# /// script
# dependencies = ["numpy", "pyarrow", "requests", "shapely"]
# ///
import io
import json
import math
import re
import shutil
import struct
import subprocess
import unicodedata
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from functools import cache
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import requests
import shapely
from shapely.ops import linemerge, unary_union

MAP = Path(__file__).parent
OUT = MAP / "images" / "streets"
TRIES = 6
METER = 1 / 111_320
SHORT = {"street": "st", "avenue": "ave", "road": "rd", "boulevard": "blvd", "drive": "dr", "place": "pl", "square": "sq"}
SHORT |= {"north": "n", "south": "s", "east": "e", "west": "w", "highway": "hwy", "lane": "ln", "parkway": "pkwy"}
NEIGHBORHOOD = r"\('[^']+', '([^']+)', (-?[\d.]+), (-?[\d.]+)\)"
BUCKET = "https://overturemaps-us-west-2.s3.amazonaws.com/"
KINDS = {"motorway": 2, "trunk": 2, "primary": 3, "secondary": 4}
OTHER_ROADS = ("tertiary", "residential", "unclassified", "living_street", "pedestrian", "footway", "service")
PATH = 0
NAMED_EVERY = 90
NAMED_TIMES = 22
WITH_A_REASON = 5
FARTHEST_STREET = 250
STREET_AROUND = 900
LANDMARK_AROUND = 3_000
TOWNS = ("city", "town")
VILLAGE = "village"
TOWN_NEARBY = 4_000
VILLAGE_NEARBY = 6_000
MAIN_ROADS = ("motorway", "trunk", "primary", "secondary")
NOT_A_SIGHT = ("swimming_pool", "fountain", "stream", "ditch", "drain")
LAYERS = {
    "near": {"size": 0.03, "unit": 1e-5, "detail": 2e-5, "around": 0.024, "pond": 4e-8, "hole": 2e-8},
    "main": {"size": 0.25, "unit": 5e-5, "detail": 1.2e-4, "around": 0.1, "pond": 1e-5, "hole": 8e-7},
}


def tiles_around(places, size, around):
    return {
        (math.floor((east + reach * x / math.cos(math.radians(north))) / size), math.floor((north + reach * y) / size))
        for north, east in places
        for reach in (0, around / 2, around)
        for x in (-1, 0, 1)
        for y in (-1, 0, 1)
    }


def tiles_in(box, tiles, size):
    west, south, east, north = (math.floor(edge / size) for edge in box)
    if (east - west + 1) * (north - south + 1) > len(tiles):
        return [(x, y) for x, y in tiles if west <= x <= east and south <= y <= north]
    return [(x, y) for x in range(west, east + 1) for y in range(south, north + 1) if (x, y) in tiles]


@cache
def session():
    web = requests.Session()
    web.mount("https://", requests.adapters.HTTPAdapter(pool_maxsize=16, max_retries=5))
    return web


class Remote(io.RawIOBase):
    def __init__(self, key, size):
        self.key, self.size, self.place = key, size, 0

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.place

    def seek(self, offset, whence=0):
        self.place = offset + (0, self.place, self.size)[whence]
        return self.place

    def read(self, length=-1):
        end = self.size if length < 0 else self.place + length
        part = {"Range": f"bytes={self.place}-{end - 1}"}
        for _ in range(TRIES):
            try:
                content = session().get(BUCKET + self.key, headers=part, timeout=90).content
            except requests.RequestException:
                session.cache_clear()
                continue
            if len(content) == end - self.place:
                self.place = end
                return content
        raise OSError(f"Could not read {self.key}.")


def find_groups(file, tiles):
    key, size = file
    remote = Remote(key, size)
    remote.seek(size - 8)
    length = struct.unpack("<I", remote.read(4))[0]
    remote.seek(size - 8 - length)
    about = parquet.read_metadata(io.BytesIO(b"PAR1" + remote.read()))
    found = []
    for index in range(about.num_row_groups):
        group = about.row_group(index)
        edges = {}
        for column in map(group.column, range(group.num_columns)):
            if column.path_in_schema.startswith("bbox."):
                edges[column.path_in_schema[5:]] = column.statistics
        box = (edges["xmin"].min, edges["ymin"].min, edges["xmax"].max, edges["ymax"].max)
        if any(tiles_in(box, tiles[name], LAYERS[name]["size"]) for name in LAYERS):
            found.append(index)
    return [(key, size, found[start : start + 8]) for start in range(0, len(found), 8)]


def rows_of(key, size, groups, columns):
    file = parquet.ParquetFile(Remote(key, size), pre_buffer=True)
    for index in groups:
        table = file.read_row_group(index, columns=["geometry", "bbox", *columns])
        edges = table["bbox"].combine_chunks()
        boxes = np.stack([np.asarray(edges.field(edge)) for edge in ("xmin", "ymin", "xmax", "ymax")], 1).tolist()
        yield from zip(boxes, table["geometry"], *(table[name].to_pylist() for name in columns))


def name_of(names):
    return names and (dict(names["common"] or ()).get("en") or names["primary"])


def read_groups(job):
    (key, size, groups), tiles = job
    found = []
    if "type=division" in key:
        for box, shape, kind, names, people in rows_of(key, size, groups, ("class", "names", "population")):
            if kind in (*TOWNS, VILLAGE) and tiles_in(box, tiles["main"], LAYERS["main"]["size"]):
                found.append((kind, name_of(names), round(box[0], 4), round(box[1], 4), people or 0))
    elif "type=place" in key:
        for box, _, addresses in rows_of(key, size, groups, ("addresses",)):
            if addresses and addresses[0]["freeform"] and tiles_in(box, tiles["near"], LAYERS["near"]["size"]):
                found.append(("address", addresses[0]["freeform"], round(box[0], 5), round(box[1], 5)))
    elif "type=water" in key:
        for box, shape, kind in rows_of(key, size, groups, ("class",)):
            for name, layer in LAYERS.items():
                spots = [] if kind in NOT_A_SIGHT else tiles_in(box, tiles[name], layer["size"])
                if spots:
                    found.append(("water", name, spots, shape.as_py()))
    else:
        for box, shape, kind, names in rows_of(key, size, groups, ("class", "names")):
            if kind in KINDS or (kind in OTHER_ROADS and names and names["primary"]):
                for name, layer in LAYERS.items():
                    is_shown = name == "near" or kind in MAIN_ROADS
                    spots = tiles_in(box, tiles[name], layer["size"]) if is_shown else []
                    if spots:
                        found.append(("road", name, spots, PATH if kind in ("footway", "service") else KINDS.get(kind), shape.as_py(), names and names["primary"]))
    return found


def plain(text):
    letters = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    words = re.findall(r"[a-z0-9]+", letters)
    return " ".join(SHORT.get(word, word) for word in words)


def nearest_to(place, towns):
    north, east = place
    wide = math.cos(math.radians(north))
    distances = ((math.hypot(town[2] - north, (town[1] - east) * wide) / METER, town) for town in towns)
    return min(distances, default=(math.inf, None))


def nearest_if_alone(places, towns, smaller):
    alone = [place for place in places if nearest_to(place, towns)[0] > TOWN_NEARBY]
    nearest = [nearest_to(place, smaller) for place in alone]
    return {town for far, town in nearest if far < VILLAGE_NEARBY}


def spots_to_name(line):
    step = 15 * METER
    for at in np.arange(step * 1.5, line.length - step, NAMED_EVERY * METER):
        ends = [line.interpolate(at + side) for side in (-step, step)]
        yield line.interpolate(at), [round(value, 5) for end in ends for value in (end.x, end.y)]


def streets_with_a_reason(places, landmarks, roads, addresses):
    shapes = [shapely.from_wkb(shape) for shape, *_ in roads]
    tree = shapely.STRtree(shapes)
    found, labels = set(), {}
    streets_of = {f"{north},{east}": None for north, east in places}

    def name_street(name, street, here):
        found.update(street)
        if not street or not re.match(r"[A-Za-z\u00c0-\u024f\d]", name):
            return
        whole = shapely.line_merge(unary_union([shapes[index] for index in street]))
        spots = [spot for line in shapely.get_parts(whole) for spot in spots_to_name(line)]
        for middle, ends in sorted(spots, key=lambda spot: spot[0].distance(here))[:NAMED_TIMES]:
            labels.setdefault((name, round(middle.x / 0.0005), round(middle.y / 0.0005)), [name, *ends])

    for north, east in places:
        here = shapely.Point(east, north)
        wide = 1 / math.cos(math.radians(north))
        near = tree.query(here.buffer(STREET_AROUND * METER * wide))
        address = f" {plain(addresses.get((east, north), ''))} "
        close = sorted((shapes[index].distance(here), index) for index in near if roads[index][1])
        close = [(far, index) for far, index in close if far < FARTHEST_STREET * METER * wide]
        named = [one for one in close if f" {plain(roads[one[1]][1])} " in address]
        if not close:
            continue
        streets = named or [one for one in close if roads[one[1]][2] != PATH]
        if not streets:
            continue
        nearest = streets[0][1]
        name = roads[nearest][1]
        streets_of[f"{north},{east}"] = name
        name_street(name, [index for index in near if roads[index][1] == name], here)
    for area, name, spots in landmarks:
        around = {index for spot in spots for index in tree.query(spot.buffer(LANDMARK_AROUND * METER))}
        street = [index for index in around if roads[index][1] == name]
        if not street:
            raise SystemExit(f"{area} has no street named {name} near its places. Check the name on openstreetmap.org.")
        name_street(name, street, shapely.MultiPoint(spots).centroid)
    return found, list(labels.values()), streets_of


def shores_of(shapes, layer, west, south):
    size, detail = layer["size"], layer["detail"]
    margin, east, north = size * 0.01, west + size, south + size
    parts = [shapely.make_valid(shapely.from_wkb(shape)) for shape in shapes]
    around = (west - margin, south - margin, east + margin, north + margin)
    water = unary_union([shapely.clip_by_rect(part, *around) for part in parts if part.area > layer["pond"]])
    water = shapely.make_valid(water.simplify(detail)).intersection(shapely.box(west, south, east, north))
    for shape in getattr(water, "geoms", [water]):
        if shape.geom_type != "Polygon" or shape.area < layer["pond"]:
            continue
        holes = [ring for ring in shape.interiors if shapely.Polygon(ring).area > layer["hole"]]
        for ring in (shape.exterior, *holes):
            line, last = [], None
            for here, there in zip(ring.coords, ring.coords[1:]):
                edges = ((0, west), (0, east), (1, south), (1, north))
                is_seam = any(abs(here[i] - at) < 1e-9 and abs(there[i] - at) < 1e-9 for i, at in edges)
                kind = 0 if is_seam else 1
                if kind != last:
                    yield last, line
                    line, last = [here], kind
                line.append(there)
            yield last, line


def roads_of(roads, layer, west, south):
    size, detail = layer["size"], layer["detail"] * 0.7
    for kind in sorted(roads, reverse=True):
        lines = (shapely.from_wkb(line) for line in roads[kind])
        merged = unary_union([shapely.clip_by_rect(line, west, south, west + size, south + size) for line in lines])
        merged = linemerge(merged) if merged.geom_type == "MultiLineString" else merged
        for line in getattr(merged, "geoms", [merged]):
            if line.geom_type == "LineString" and not line.is_empty:
                yield kind, line.simplify(detail).coords


def write_number(file, value):
    value = value * 2 if value >= 0 else -value * 2 - 1
    while value > 127:
        file.append(value % 128 + 128)
        value //= 128
    file.append(value)


def write_tile(job):
    name, (column, row), shapes, roads = job
    layer = LAYERS[name]
    west, south = column * layer["size"], row * layer["size"]
    file, x, y = bytearray(), 0, 0
    for lines in (shores_of(shapes, layer, west, south), roads_of(roads, layer, west, south)):
        for kind, line in lines:
            spots = [(round((east - west) / layer["unit"]), round((north - south) / layer["unit"])) for east, north, *_ in line]
            spots = [spot for index, spot in enumerate(spots) if index == 0 or spot != spots[index - 1]]
            if len(spots) > 1:
                file.append(kind)
                write_number(file, len(spots))
                for spot in spots:
                    write_number(file, spot[0] - x)
                    write_number(file, spot[1] - y)
                    x, y = spot
    if file:
        (OUT / name / f"{column}_{row}.bin").write_bytes(file)
    return name, f"{column}_{row}", bool(file)


def main():
    content = (MAP / "content.sql").read_text()
    rows = re.findall(r"\('([^']+)', '[^']+', (?:'[A-Z]\w+', )?(-?[\d.]+), (-?[\d.]+),", content)
    places = [(float(north), float(east)) for _, north, east in rows]
    famous = re.search(r"insert into landmark_street .*?;", content, re.DOTALL)[0]
    landmarks = [
        (area, name, [shapely.Point(float(east), float(north)) for within, north, east in rows if within == area])
        for area, name in re.findall(r"\('([^']+)', '([^']+)'\)", famous)
    ]
    tiles = {name: tiles_around(places, one["size"], one["around"]) for name, one in LAYERS.items()}
    opening = subprocess.run(["node", MAP / "opening-tiles.ts"], check=True, capture_output=True, text=True).stdout
    tiles["main"] |= {tuple(map(int, tile.split("_"))) for tile in opening.split()}
    latest = re.findall(r"<Prefix>(release/[^<]+)", session().get(BUCKET + "?list-type=2&prefix=release/&delimiter=/").text)[-1]
    files = []
    for kind in ("base/type=water", "divisions/type=division", "places/type=place", "transportation/type=segment"):
        listing = session().get(f"{BUCKET}?list-type=2&prefix={latest}theme={kind}/").text
        files += [(key, int(size)) for key, size in re.findall(r"<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>", listing)]
    with ThreadPoolExecutor(12) as pool:
        groups = [group for found in pool.map(lambda file: find_groups(file, tiles), files) for group in found]
    water, roads, addresses = defaultdict(list), [], {}
    towns, small_towns, villages = set(), set(), set()
    with ProcessPoolExecutor(5, mp_context=get_context("spawn")) as pool:
        for found in pool.map(read_groups, [(group, tiles) for group in groups]):
            for kind, *about in found:
                if kind == "water":
                    for spot in about[1]:
                        water[about[0], spot].append(about[2])
                elif kind == "road":
                    roads.append(about)
                elif kind in TOWNS:
                    (towns if about[-1] else small_towns).add(tuple(about))
                elif kind == VILLAGE:
                    villages.add(tuple(about))
                else:
                    addresses[about[1], about[2]] = about[0]
        areas = [(name, float(east), float(north)) for name, north, east in re.findall(NEIGHBORHOOD, content)]
        towns |= nearest_if_alone(places, [*towns, *areas], small_towns)
        towns |= nearest_if_alone(places, [*towns, *areas], villages)
        named = [index for index, road in enumerate(roads) if road[0] == "near"]
        chosen, labels, streets_of = streets_with_a_reason(places, landmarks, [(roads[index][3], roads[index][4], roads[index][2]) for index in named], addresses)
        chosen = {named[index] for index in chosen}
        drawn = defaultdict(lambda: defaultdict(list))
        for index, (layer, spots, kind, shape, _) in enumerate(roads):
            if kind or index in chosen:
                for spot in spots:
                    drawn[layer, spot][kind or WITH_A_REASON].append(shape)
        shutil.rmtree(OUT, ignore_errors=True)
        for name in LAYERS:
            (OUT / name).mkdir(parents=True)
        jobs = [(name, spot, water[name, spot], dict(drawn[name, spot])) for name in LAYERS for spot in sorted(tiles[name])]
        written = list(pool.map(write_tile, jobs, chunksize=4))
    index = {layer: [spot for name, spot, is_full in written if is_full and name == layer] for layer in LAYERS}
    index |= {"empty": [spot for name, spot, is_full in written if not is_full and name == "main"]}
    index |= {"towns": sorted(towns, key=lambda town: -town[3])}
    (OUT / "names.json").write_text(json.dumps(labels, separators=(",", ":"), ensure_ascii=False))
    (MAP / "streets.json").write_text(json.dumps(streets_of, indent=2, ensure_ascii=False) + "\n")
    (OUT / "index.json").write_text(json.dumps(index, separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    main()
