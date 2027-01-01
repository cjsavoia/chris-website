insert into area (name, within, country) values
  ('Boston', 'Massachusetts', 'United States'),
  ('Massachusetts', 'United States', 'United States'),
  ('Martha’s Vineyard', 'Massachusetts', 'United States'),
  ('Providence', 'Rhode Island', 'United States'),
  ('Connecticut', 'United States', 'United States'),
  ('Maine', 'United States', 'United States'),
  ('Vermont', 'United States', 'United States'),
  ('New Hampshire', 'United States', 'United States'),
  ('New York City', 'New York', 'United States'),
  ('Upstate New York', 'United States', 'United States'),
  ('New Jersey', 'United States', 'United States'),
  ('Philadelphia', 'Pennsylvania', 'United States'),
  ('Outer Banks', 'North Carolina', 'United States'),
  ('Raleigh', 'North Carolina', 'United States'),
  ('Asheville', 'North Carolina', 'United States'),
  ('Virginia', 'United States', 'United States'),
  ('Myrtle Beach', 'South Carolina', 'United States'),
  ('South Carolina', 'United States', 'United States'),
  ('Atlanta', 'Georgia', 'United States'),
  ('Florida', 'United States', 'United States'),
  ('Key West', 'Florida', 'United States'),
  ('Nashville', 'Tennessee', 'United States'),
  ('New Orleans', 'Louisiana', 'United States'),
  ('Austin', 'Texas', 'United States'),
  ('Dallas', 'Texas', 'United States'),
  ('Chicago', 'Illinois', 'United States'),
  ('Cincinnati', 'Ohio', 'United States'),
  ('Indianapolis', 'Indiana', 'United States'),
  ('Detroit', 'Michigan', 'United States'),
  ('Fort Collins', 'Colorado', 'United States'),
  ('Las Vegas', 'Nevada', 'United States'),
  ('Los Angeles', 'California', 'United States'),
  ('San Diego', 'California', 'United States'),
  ('Alaska', 'United States', 'United States'),
  ('Montréal', 'Canada', 'Canada'),
  ('Québec City', 'Canada', 'Canada'),
  ('Ottawa', 'Canada', 'Canada'),
  ('Monterrey', 'Mexico', 'Mexico'),
  ('Querétaro', 'Mexico', 'Mexico'),
  ('Cancún', 'Mexico', 'Mexico'),
  ('Dominican Republic', 'Caribbean', null),
  ('Paris', 'France', 'France'),
  ('Normandy', 'France', 'France'),
  ('South of France', 'France', 'France'),
  ('Barcelona', 'Spain', 'Spain'),
  ('Copenhagen', 'Denmark', 'Denmark'),
  ('Odense', 'Denmark', 'Denmark'),
  ('Dublin', 'Ireland', 'Ireland'),
  ('Galway and Clare', 'Ireland', 'Ireland'),
  ('Cork', 'Ireland', 'Ireland'),
  ('England', 'United Kingdom', 'United Kingdom'),
  ('Amsterdam', 'Netherlands', 'Netherlands'),
  ('Paros', 'Greece', 'Greece'),
  ('Lefkada', 'Greece', 'Greece'),
  ('Sicily', 'Italy', 'Italy'),
  ('Naples', 'Italy', 'Italy'),
  ('Florence', 'Italy', 'Italy'),
  ('Venice', 'Italy', 'Italy'),
  ('Trieste', 'Italy', 'Italy'),
  ('Slovenia', 'Europe', null),
  ('Istria', 'Croatia', 'Croatia'),
  ('Wisconsin', 'United States', 'United States'),
  ('Iowa', 'United States', 'United States'),
  ('San Francisco', 'California', 'United States'),
  ('Utah', 'United States', 'United States'),
  ('Missouri', 'United States', 'United States'),
  ('Kansas', 'United States', 'United States'),
  ('Oregon', 'United States', 'United States'),
  ('Michigan', 'United States', 'United States'),
  ('Kentucky', 'United States', 'United States'),
  ('Ohio', 'United States', 'United States'),
  ('Florida Panhandle', 'Florida', 'United States'),
  ('Alabama', 'United States', 'United States'),
  ('Pittsburgh', 'Pennsylvania', 'United States'),
  ('West Virginia', 'United States', 'United States'),
  ('New Mexico', 'United States', 'United States'),
  ('Minnesota', 'United States', 'United States'),
  ('Costa Rica', 'Central America', null),
  ('Puerto Rico', 'Caribbean', null),
  ('Milan', 'Italy', 'Italy'),
  ('Piedmont', 'Italy', 'Italy'),
  ('Veneto', 'Italy', 'Italy'),
  ('Singapore', 'Asia', null);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Boston', 'Rowes Wharf', 'Travel', 42.356, -71.049, null, null, null, false),
  ('Boston', 'Long Wharf', 'Travel', 42.36, -71.048, null, null, null, false),
  ('Boston', 'Old State House', 'Sights', 42.35873, -71.05745, null, null, null, false),
  ('Boston', 'Faneuil Hall Marketplace', 'Sights', 42.36015, -71.05511, null, null, null, false),
  ('Boston', 'Cheers', 'Drinks', 42.35592, -71.07129, null, 'Pub', null, false),
  ('Boston', 'Rubato HK Café', 'Food', 42.27325, -71.02498, 'Quincy', 'Hong Kong style cafe', null, false),
  ('Boston', 'Roy’s Kabab', 'Food', 42.1609, -70.90289, 'Rockland', 'Lebanese', null, false),
  ('Boston', 'La Famiglia Giorgio’s', 'Food', 42.36456, -71.05555, null, 'Italian', 'Massive meatballs', false),
  ('Boston', 'Bova’s Bakery', 'Food', 42.36521, -71.05562, null, 'Bakery', 'Post Bar food open late get the Steak and Cheese croissant', false),
  ('Boston', 'Stanza Dei Sigari', 'Drinks', 42.36413, -71.05432, null, 'Cocktail bar', 'Cigars and Whiskey', false),
  ('Boston', 'Mike’s Pastry', 'Food', 42.36428, -71.05438, null, 'Dessert shop', 'Cannoli', false),
  ('Boston', 'Caffe Vittoria', 'Food', 42.36414, -71.05438, null, 'Italian', 'Espresso Martini', false),
  ('Boston', 'Arya Trattoria', 'Food', 42.36329, -71.055, null, 'Italian', 'If you can get a table', false),
  ('Boston', 'Ducali Pizzeria & Bar', 'Food', 42.36709, -71.05807, null, 'Pizza', 'Strong drinks pre Celtics/Bruins', false),
  ('Boston', 'Bunratty Tavern', 'Drinks', 42.52392, -71.10298, 'Reading', 'Irish pub', null, false),
  ('Boston', 'The Bancroft', 'Food', 42.48802, -71.22265, 'Burlington', 'Steakhouse', null, false),
  ('Boston', 'Lyndell’s Bakery', 'Food', 42.40006, -71.11293, 'Somerville', 'Bakery', null, false),
  ('Boston', 'Piers Park', 'Sights', 42.36496, -71.03615, null, null, null, false),
  ('Boston', 'The Tall Ship Boston', 'Stays', 42.36497, -71.04131, null, null, null, false),
  ('Boston', 'Tony & Elaine’s', 'Food', 42.36558, -71.05826, null, 'Italian', null, false),
  ('Boston', 'Downeast Cider House', 'Drinks', 42.36426, -71.03255, 'East Boston', 'Bar', null, false),
  ('Boston', 'Santarpio’s Pizza', 'Food', 42.37262, -71.03529, null, 'Pizza', null, false),
  ('Boston', 'Aquitaine', 'Food', 42.34373, -71.07231, null, 'French', null, false),
  ('Boston', 'Improv Asylum', 'Sights', 42.36295, -71.05551, null, null, null, false),
  ('Boston', 'Taiyaki NYC - Boston', 'Food', 42.351, -71.04476, null, 'Ice cream shop', null, false),
  ('Boston', 'Yaz’s Table', 'Food', 42.13685, -70.95003, 'Abington', 'Mediterranean', null, false),
  ('Boston', 'Zen Restaurant', 'Food', 42.358, -71.062, null, null, null, false),
  ('Boston', 'Rondo’s Submarine Sandwiches', 'Food', 42.341, -71.054, null, null, null, false),
  ('Boston', 'The Banshee', 'Drinks', 42.31897, -71.05667, null, 'Irish pub', null, false),
  ('Boston', 'Soup Shack Brookline', 'Food', 42.34521, -71.12652, 'Brookline', 'Ramen', null, false),
  ('Boston', 'Mortadella Head', 'Food', 42.39716, -71.12201, 'Somerville', 'Italian', null, false),
  ('Boston', 'Borrachito Taqueria & Spirits', 'Food', 42.34969, -71.04362, null, 'Taco', null, false),
  ('Boston', 'Fat Baby', 'Food', 42.33506, -71.04628, null, 'Sushi', null, false),
  ('Boston', 'Moko Japanese Cuisine', 'Food', 42.33575, -71.03749, null, 'Japanese', null, false),
  ('Boston', 'The Broadway', 'Food', 42.33577, -71.03619, null, 'American', null, false),
  ('Boston', 'Publico Street Bistro & Garden', 'Drinks', 42.33736, -71.04353, null, 'Cocktail bar', null, false),
  ('Boston', 'Local 149', 'Food', 42.33314, -71.02724, null, 'Gastropub', null, false),
  ('Boston', 'Sidewalk Cafe South Boston', 'Food', 42.33487, -71.03349, null, 'Cafe', null, false),
  ('Boston', 'My Diner', 'Food', 42.33795, -71.04238, null, 'Diner', null, false),
  ('Boston', 'High Street Place Food Hall', 'Food', 42.35421, -71.05558, null, null, null, false),
  ('Boston', '224 Boston Street Neighborhood Restaurant in Dorchester', 'Food', 42.32226, -71.06097, null, 'Comfort food', null, false),
  ('Boston', 'Buff’s Pub', 'Drinks', 42.35705, -71.18646, 'Newton', 'Sports bar', null, false),
  ('Boston', 'Fiorella’s Express', 'Food', 42.35047, -71.16849, 'Brighton', null, null, false),
  ('Boston', 'Shore Leave', 'Drinks', 42.34544, -71.06401, null, 'Tiki bar', null, false),
  ('Boston', 'Hunter’s Kitchen and Bar', 'Food', 42.3352, -71.04602, null, 'Southern', null, false),
  ('Boston', 'The Pour Yard', 'Drinks', 42.25001, -70.99429, 'Quincy', 'Cocktail bar', null, false),
  ('Boston', 'Break Rock Brewing', 'Drinks', 42.29942, -71.0311, 'Quincy', 'Brewery', null, false),
  ('Boston', 'Zaftigs Delicatessen', 'Food', 42.34382, -71.12377, 'Brookline', 'Delicatessen', 'Matzo ball soup', false),
  ('Boston', 'Biddy Early’s', 'Drinks', 42.35475, -71.05364, null, 'Irish pub', null, false),
  ('Boston', 'King & I', 'Food', 42.36036, -71.07065, null, 'Asian fusion', null, false),
  ('Boston', 'BRIX Wine Shop', 'Shops', 42.35724, -71.05239, null, null, 'Pick six wine', false),
  ('Boston', 'Peach Farm', 'Food', 42.35116, -71.06046, null, 'Chinese', null, false),
  ('Boston', 'Yvonne’s', 'Food', 42.35554, -71.06137, null, 'American', null, false),
  ('Boston', 'Ruckus', 'Food', 42.35118, -71.06093, null, 'Ramen', null, false),
  ('Boston', 'Crudo', 'Food', 42.36369, -71.05591, null, 'Japanese', null, false),
  ('Boston', 'Phở Pasteur', 'Food', 42.35141, -71.06272, null, 'Vietnamese', null, false),
  ('Boston', 'Jade Garden', 'Food', 42.35076, -71.06066, null, 'Chinese', null, false),
  ('Boston', 'Shojo', 'Food', 42.35114, -71.06096, null, 'Gastropub', null, false),
  ('Boston', 'Al’s South Street Cafe', 'Food', 42.35185, -71.05748, null, 'Salad bar', null, false),
  ('Boston', 'Trattoria Il Panino', 'Food', 42.36385, -71.05472, null, 'Italian', null, false),
  ('Boston', 'Modern Pastry - Underground', 'Food', 42.36326, -71.05479, null, null, null, false),
  ('Boston', 'Buttermilk & Bourbon', 'Food', 42.3515, -71.07847, null, 'Tapas bar', null, false),
  ('Boston', 'Country Kitchen', 'Food', 42.15352, -71.24665, 'Walpole', 'Donut shop', null, false),
  ('Boston', 'Taberna de Haro', 'Food', 42.34587, -71.10681, 'Brookline', 'Tapas bar', null, false),
  ('Boston', 'Houghton’s Pond', 'Sights', 42.207, -71.096, 'Milton', null, null, false),
  ('Boston', 'Brato Brewhouse & Kitchen', 'Drinks', 42.35565, -71.14801, null, 'Brewery', null, false),
  ('Boston', 'Neptune Oyster', 'Food', 42.36327, -71.056, null, 'Seafood', null, false),
  ('Boston', 'Doughboy Donuts & Deli', 'Food', 42.34018, -71.05694, null, 'Donut shop', null, false),
  ('Boston', 'Jim’s Market', 'Food', 42.43517, -71.0964, 'Medford', 'Sandwich shop', 'Get the B-boy', false),
  ('Boston', 'El Centro Mexican Restaurant', 'Food', 42.33863, -71.07592, null, 'Mexican', null, false),
  ('Boston', 'The Red House Restaurant', 'Food', 42.3723, -71.12125, 'Cambridge', 'Seafood', null, false),
  ('Boston', 'Felipe’s Taqueria', 'Food', 42.37344, -71.1205, 'Cambridge', 'Mexican', null, false),
  ('Boston', 'Alden & Harlow', 'Food', 42.37359, -71.12132, 'Cambridge', 'American', null, false),
  ('Boston', 'Brass Union', 'Drinks', 42.37971, -71.0952, 'Somerville', 'Lounge', null, false),
  ('Boston', 'Smith & Wollensky', 'Food', 42.35288, -71.05259, null, 'Steakhouse', null, false),
  ('Boston', 'Mooo', 'Food', 42.3583, -71.06201, null, 'Steakhouse', null, false),
  ('Boston', 'District Kitchen', 'Food', 42.42766, -71.07359, 'Malden', 'Chinese', null, false),
  ('Boston', 'Commonwealth BBQ', 'Food', 42.051, -71.346, 'Wrentham', 'Barbecue', null, false),
  ('Boston', 'Assaggio', 'Food', 42.36456, -71.05421, null, 'Italian', null, false),
  ('Boston', 'Antico Forno', 'Food', 42.36374, -71.05558, null, 'Italian', null, false),
  ('Boston', 'Lucca', 'Food', 42.36314, -71.05529, null, 'Italian', null, false),
  ('Boston', 'Formaggio Kitchen', 'Food', 42.38113, -71.13856, 'Cambridge', 'Specialty foods store', null, false),
  ('Boston', 'South Street Diner', 'Food', 42.34981, -71.05776, null, 'Diner', null, false),
  ('Boston', 'Dumpling Cafe', 'Food', 42.35128, -71.0632, null, 'Chinese', null, false),
  ('Boston', 'Volante Farms', 'Food', 42.29281, -71.25035, 'Needham', 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Massachusetts', 'Worcester', 'Towns', 42.263, -71.802, null, null, null, false),
  ('Massachusetts', 'Plymouth', 'Towns', 41.958, -70.667, null, null, null, false),
  ('Massachusetts', 'Beachcomber in Wellfleet', 'Sights', 41.94403, -69.9852, null, null, null, false),
  ('Massachusetts', 'Sagamore Beach', 'Towns', 41.798, -70.53, null, null, null, false),
  ('Massachusetts', 'Green Harbor', 'Towns', 42.078, -70.649, null, null, null, false),
  ('Massachusetts', 'Brant Rock', 'Towns', 42.086, -70.641, null, null, null, false),
  ('Massachusetts', 'Duxbury Beach', 'Sights', 42.042, -70.636, null, null, null, false),
  ('Massachusetts', 'Worcester Polytechnic Institute', 'Sights', 42.275, -71.806, null, null, null, false),
  ('Massachusetts', 'The Sole Proprietor', 'Food', 42.27119, -71.80742, 'Worcester', 'Seafood', null, false),
  ('Massachusetts', 'Worcester Public Market', 'Food', 42.25581, -71.79785, 'Worcester', 'Farmers market', null, false),
  ('Massachusetts', 'Polar Park', 'Sights', 42.25709, -71.80083, 'Worcester', null, null, false),
  ('Massachusetts', 'Mare E Monti', 'Food', 42.25765, -71.78638, 'Worcester', 'Italian', null, false),
  ('Massachusetts', 'Dino’s Restaurant', 'Food', 42.26434, -71.77717, 'Worcester', 'Italian', null, false),
  ('Massachusetts', 'Cafe Assisi', 'Food', 42.05008, -71.34559, 'Wrentham', 'Italian', 'Great Italian', false),
  ('Massachusetts', 'The Winsor House at Island Creek Oyster Farm', 'Food', 42.03587, -70.67282, 'Duxbury', 'Seafood', null, false),
  ('Massachusetts', 'Feng Sushi Restaurant', 'Food', 42.38156, -71.56861, 'Hudson', 'Sushi', null, false),
  ('Massachusetts', 'Hearth Artisan Bread', 'Food', 41.92699, -70.64559, 'Plymouth', 'Bakery', null, false),
  ('Massachusetts', 'The Riverhouse Cafe', 'Food', 42.83545, -71.65022, 'Milford', 'Cafe', null, false),
  ('Massachusetts', 'Cafe Deli', 'Food', 42.04236, -70.88797, 'Hanson', 'Delicatessen', null, false),
  ('Massachusetts', 'The Raw Bar at Island Creek Oyster Farm', 'Food', 42.03642, -70.67021, 'Duxbury', 'Seafood', null, false),
  ('Massachusetts', 'Su Casa', 'Food', 41.9564, -70.66468, 'Plymouth', 'Mexican', null, false),
  ('Massachusetts', 'French Memories', 'Food', 42.0386, -70.6714, 'Duxbury', 'Bakery', null, false),
  ('Massachusetts', 'Alley Kat Lane', 'Sights', 42.01448, -70.7295, 'Kingston', null, null, false),
  ('Massachusetts', 'Iron Duke Brewing', 'Drinks', 42.15454, -72.47543, 'Ludlow', 'Brewery', null, false),
  ('Massachusetts', 'Student Prince Cafe And Fort Restaurant', 'Food', 42.10367, -72.59369, 'Springfield', 'German', null, false),
  ('Massachusetts', 'Bernie’s Dining Depot', 'Food', 42.19949, -72.56521, 'Chicopee', 'Diner', null, false),
  ('Massachusetts', 'Weathervane Tavern', 'Food', 42.61123, -70.87592, 'Hamilton', 'American', null, false),
  ('Massachusetts', 'Filho’s Cucina', 'Food', 42.61053, -71.57434, 'Groton', 'Italian', null, false),
  ('Massachusetts', 'King Street Cafe', 'Food', 42.06709, -71.39773, 'Franklin', 'Cafe', null, false),
  ('Massachusetts', 'Joe’s Diner', 'Food', 42.31019, -73.25218, 'Lee', 'Diner', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Martha’s Vineyard', 'Old House Pond', 'Sights', 41.431, -70.658, null, null, null, false),
  ('Martha’s Vineyard', 'Great Rock Bight Preserve', 'Sights', 41.38, -70.737, null, null, null, false),
  ('Martha’s Vineyard', 'Menemsha', 'Towns', 41.352, -70.764, null, null, null, false),
  ('Martha’s Vineyard', 'Oak Bluffs', 'Towns', 41.454, -70.562, null, null, null, false),
  ('Martha’s Vineyard', 'South Beach', 'Sights', 41.348, -70.529, null, null, null, false),
  ('Martha’s Vineyard', 'Watcha Pond', 'Sights', 41.351, -70.614, null, null, null, false),
  ('Martha’s Vineyard', 'Jaws Bridge', 'Sights', 41.4161, -70.54875, null, null, null, false),
  ('Martha’s Vineyard', 'ArtCliff Diner', 'Food', 41.45319, -70.59987, 'Vineyard Haven', 'Diner', null, false),
  ('Martha’s Vineyard', 'The Dockside Inn', 'Stays', 41.45829, -70.55796, 'Oak Bluffs', null, null, false),
  ('Martha’s Vineyard', 'Mansion House Inn on Martha’s Vineyard', 'Stays', 41.45381, -70.60309, 'Vineyard Haven', null, null, false),
  ('Martha’s Vineyard', 'Detente', 'Food', 41.39036, -70.51251, 'Edgartown', 'American', null, false),
  ('Martha’s Vineyard', 'The Seafood Shanty', 'Food', 41.3893, -70.51111, 'Edgartown', 'Seafood', null, false),
  ('Martha’s Vineyard', 'Fuller Street Beach', 'Sights', 41.39651, -70.50475, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'Harbor View Hotel', 'Stays', 41.39261, -70.50682, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'The Dunes', 'Food', 41.35206, -70.51501, 'Edgartown', 'American', null, false),
  ('Martha’s Vineyard', 'Farm Neck Cafe', 'Food', 41.43713, -70.56971, 'Oak Bluffs', 'American', null, false),
  ('Martha’s Vineyard', 'Wilson’s Landing Boat Ramp', 'Travel', 41.367, -70.55, 'Edgartown', null, null, false),
  ('Martha’s Vineyard', 'Menemsha Fish Market', 'Food', 41.35361, -70.76556, 'Chilmark', 'Fishmonger', null, false),
  ('Martha’s Vineyard', 'The Steamship Authority Vineyard Haven Terminal', 'Travel', 41.45511, -70.60069, 'Tisbury', null, null, false),
  ('Martha’s Vineyard', 'Woods Hole Terminal', 'Travel', 41.52261, -70.66992, 'Falmouth', null, null, false),
  ('Martha’s Vineyard', 'The Steamship Authority Oak Bluffs Terminal', 'Travel', 41.45793, -70.55591, 'Oak Bluffs', null, null, false),
  ('Martha’s Vineyard', 'Steamship Authority Palmer Avenue Lot', 'Travel', 41.5603, -70.61909, 'Falmouth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Providence', 'Champlin’s Seafood', 'Food', 41.37712, -71.51263, 'Narragansett', 'Seafood', null, false),
  ('Providence', 'Madeira Restaurant', 'Food', 41.81421, -71.3719, 'East Providence', 'Portuguese', null, false),
  ('Providence', '10 Rocks Tapas Bar & Restaurant', 'Food', 41.8604, -71.39925, 'Pawtucket', 'Tapas bar', 'Tapas and karaoke, get the octopus', false),
  ('Providence', 'Al Forno Restaurant', 'Food', 41.81732, -71.4006, null, 'Italian', 'Top Italian restaurant', false),
  ('Providence', 'The Hot Club', 'Food', 41.81725, -71.40166, null, 'Bar and grill', 'Best summer views of the water front. Old biker bar redone now in new vibes. Would take a good group of friends here for sunset.', false),
  ('Providence', 'Providence GPub', 'Food', 41.82292, -71.41052, null, 'Gastropub', 'Best bar in town, lots of bar games and great crowd. Try the basement then the rooftop', false),
  ('Providence', 'Nicks on Broadway', 'Food', 41.81839, -71.43484, null, 'American', 'Down the street from Julians, another great brunch spot', false),
  ('Providence', 'Ogie’s Trailer Park', 'Food', 41.81713, -71.42751, null, 'American', 'Hipster trailer park eclectic bar with great music and cocktails, and cheap beer!', false),
  ('Providence', 'Los Andes', 'Food', 41.83317, -71.43734, null, 'Peruvian', 'Best Peruvian food I’ve ever had', false),
  ('Providence', 'Julian’s', 'Food', 41.81997, -71.42827, null, 'Breakfast and brunch', 'Top spot for brunch', false),
  ('Providence', 'Bucktown', 'Food', 41.81883, -71.42577, null, 'Seafood', 'Glutinous and delicious fried chicken', false),
  ('Providence', 'Venda Ravioli', 'Food', 41.82382, -71.42691, null, 'Italian', 'Classic, must check out Italian bodega for great over the counter foods. Ask for the fresh ravioli to take home!', false),
  ('Providence', 'NAMI', 'Food', 41.82329, -71.42474, null, 'Sushi', 'Good sushi', false),
  ('Providence', 'White Electric Coffee', 'Food', 41.81848, -71.41995, null, 'Cafe', 'Great bagels', false),
  ('Providence', 'Massimo Ristorante', 'Food', 41.82315, -71.42233, null, 'Italian', null, false),
  ('Providence', 'The Eddy', 'Drinks', 41.82292, -71.41211, null, 'Cocktail bar', 'Best cocktails in town', false),
  ('Providence', 'Den Den Café Asiana', 'Food', 41.82875, -71.40818, null, 'Asian fusion', 'Top top', false),
  ('Providence', 'Den Den Korean Fried Chicken', 'Food', 41.82821, -71.40035, null, 'Korean', 'Top pick', false),
  ('Providence', 'PVDonuts', 'Food', 41.81932, -71.40022, null, 'Donut shop', null, false),
  ('Providence', 'Don Jose Tequilas Restaurant', 'Food', 41.82388, -71.42933, null, 'Mexican', null, false),
  ('Providence', 'Durk’s Bar•B•Q', 'Food', 41.82196, -71.4158, null, 'Barbecue', null, false),
  ('Providence', 'Tallulah’s Taqueria', 'Food', 41.82688, -71.4334, null, 'Taco', null, false),
  ('Providence', 'The Point Tavern', 'Food', 41.81962, -71.39716, null, 'Bar and grill', null, false),
  ('Providence', 'The Slow Rhode', 'Food', 41.81888, -71.42381, null, 'American', null, false),
  ('Providence', 'Cassarino’s Restaurant', 'Food', 41.82351, -71.42387, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Connecticut', 'Zuppardi’s Apizza', 'Food', 41.27347, -72.94466, 'West Haven', 'Pizza', null, false),
  ('Connecticut', 'City Steam Brewery', 'Drinks', 41.76787, -72.67282, 'Hartford', 'Brewery', null, false),
  ('Connecticut', 'Reins Deli-Restaurant', 'Food', 41.83, -72.483, 'Vernon', 'Delicatessen', null, false),
  ('Connecticut', 'Takumi Sushi Ramen&Lounge', 'Food', 41.27623, -72.83522, 'Branford', 'Japanese', 'Best sushi', false),
  ('Connecticut', 'Russian Lady', 'Drinks', 41.76804, -72.67806, 'Hartford', 'Dance club', null, false),
  ('Connecticut', 'Frank Pepe Pizzeria Napoletana', 'Food', 41.30294, -72.91703, 'New Haven', 'Pizza', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Maine', 'Friendship', 'Towns', 43.984, -69.334, null, null, null, false),
  ('Maine', 'Brickyard Hollow', 'Drinks', 43.6591, -70.24888, 'Portland', 'Brewery', null, false),
  ('Maine', 'Novare Res Bier Cafe', 'Drinks', 43.65711, -70.25473, 'Portland', 'Beer bar', null, false),
  ('Maine', 'Lincolns', 'Drinks', 43.65697, -70.25316, 'Portland', 'Speakeasy', null, false),
  ('Maine', 'The Portland Hunt & Alpine Club', 'Drinks', 43.65812, -70.25452, 'Portland', 'Cocktail bar', null, false),
  ('Maine', 'Bull Feeney’s', 'Drinks', 43.65665, -70.25313, 'Portland', 'Irish pub', null, true),
  ('Maine', 'LFK', 'Food', 43.65282, -70.26701, 'Portland', 'Gastropub', null, false),
  ('Maine', 'Urban Farm Fermentory & Gruit Brewing Co.', 'Drinks', 43.66939, -70.25635, 'Portland', 'Brewery', null, false),
  ('Maine', 'Hot Suppa', 'Food', 43.65308, -70.26837, 'Portland', 'Breakfast and brunch', null, false),
  ('Maine', 'Dutch’s', 'Food', 43.65789, -70.26056, 'Portland', 'Breakfast and brunch', null, false),
  ('Maine', 'Top of the East', 'Drinks', 43.65477, -70.26391, 'Portland', 'Cocktail bar', null, false),
  ('Maine', 'Allagash Brewing Company', 'Drinks', 43.70305, -70.31748, 'Portland', 'Brewery', null, false),
  ('Maine', 'Shipyard Brewing Company', 'Drinks', 43.66143, -70.24881, 'Portland', 'Brewery', null, false),
  ('Maine', 'Rising Tide Brewing Company', 'Drinks', 43.66548, -70.25727, 'Portland', 'Brewery', null, false),
  ('Maine', 'Scales', 'Food', 43.65683, -70.24963, 'Portland', 'Seafood', null, false),
  ('Maine', 'Isa', 'Food', 43.658, -70.265, 'Portland', 'American', null, false),
  ('Maine', 'David’s Restaurant', 'Food', 43.65715, -70.2591, 'Portland', 'American', null, false),
  ('Maine', 'Nosh Kitchen Bar', 'Food', 43.65545, -70.26181, 'Portland', 'Gastropub', null, false),
  ('Maine', 'Vena’s Fizz House', 'Drinks', 43.67905, -70.36844, 'Westbrook', 'Cocktail bar', null, false),
  ('Maine', 'Duckfat', 'Food', 43.6602, -70.25037, 'Portland', 'Sandwich shop', null, false),
  ('Maine', 'Cellardoor Winery at The Point', 'Drinks', 43.659, -70.253, 'Portland', 'Winery', null, false),
  ('Maine', 'Tipo Restaurant', 'Food', 43.67755, -70.281, 'Portland', 'Italian', null, false),
  ('Maine', 'Liquid Riot Bottling Company', 'Drinks', 43.65446, -70.25428, 'Portland', 'Brewery', null, false),
  ('Maine', 'Blue Lobster Urban Winery', 'Drinks', 43.66939, -70.25635, 'Portland', 'Winery', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Vermont', 'Killington', 'Towns', 43.678, -72.78, null, null, null, false),
  ('Vermont', 'Sunset Rock', 'Sights', 44.465, -72.68197, 'Stowe', null, null, false),
  ('Vermont', 'Stowe Mercantile', 'Shops', 44.46495, -72.68667, 'Stowe', null, null, false),
  ('Vermont', 'Café on Main', 'Food', 44.46526, -72.68679, 'Stowe', 'Bakery', null, false),
  ('Vermont', 'Shakedown Street BBQ & Grill', 'Food', 44.4756, -72.70153, 'Stowe', 'Barbecue', null, false),
  ('Vermont', 'Stowe Cider', 'Drinks', 44.4758, -72.70183, 'Stowe', null, null, false),
  ('Vermont', 'Piecasso', 'Food', 44.474, -72.71455, 'Stowe', 'Pizza', null, false),
  ('Vermont', 'von Trapp Brewery & Bierhall', 'Drinks', 44.47075, -72.7351, 'Stowe', 'Brewery', null, false),
  ('Vermont', 'Stowe Recreation Path', 'Sights', 44.46553, -72.68475, 'Stowe', null, null, false),
  ('Vermont', 'Remarkable Things at Stowe Craft', 'Shops', 44.465, -72.688, 'Stowe', null, null, false),
  ('Vermont', 'Lake Champlain Chocolates', 'Food', 44.46522, -72.68904, 'Stowe', 'Chocolatier', null, false),
  ('Vermont', 'Cliff House Restaurant', 'Food', 44.53739, -72.81431, 'Stowe', 'American', null, false),
  ('Vermont', 'Idletyme Brewing Company', 'Drinks', 44.47387, -72.71395, 'Stowe', 'Brewery', null, false),
  ('Vermont', 'Trapp Family Lodge', 'Food', 44.46548, -72.7452, 'Stowe', 'Austrian', null, false),
  ('Vermont', 'The WhistlePig Pavilion', 'Food', 44.53037, -72.78037, 'Stowe', null, null, false),
  ('Vermont', 'Grant’s', 'Food', 44.46661, -72.68873, 'Stowe', null, null, false),
  ('Vermont', 'Whip Bar & Grill', 'Food', 44.46519, -72.68711, 'Stowe', 'Bar and grill', null, false),
  ('Vermont', 'Green Mountain Inn', 'Stays', 44.46536, -72.68712, 'Stowe', null, null, false),
  ('Vermont', 'Harrison’s Restaurant', 'Food', 44.46563, -72.6869, 'Stowe', 'American', null, false),
  ('Vermont', 'Edson Hill', 'Stays', 44.51097, -72.73463, 'Stowe', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Hampshire', 'White Mountains', 'Towns', 44.164, -71.433, null, null, null, false),
  ('New Hampshire', 'Pub 32', 'Food', 44.05, -71.65932, 'Lincoln', 'Gastropub', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New York City', 'Riverhead', 'Towns', 40.917, -72.662, null, null, null, false),
  ('New York City', 'Piermont', 'Towns', 41.042, -73.918, null, null, null, false),
  ('New York City', 'Rockland Bakery', 'Food', 41.10003, -73.99938, 'Nanuet', 'Bakery', null, false),
  ('New York City', '4 Charles Prime Rib', 'Food', 40.73514, -74.00066, null, 'Steakhouse', null, false),
  ('New York City', 'Maggiano’s Little Italy', 'Food', 40.73532, -73.61562, 'Garden City', 'Italian', null, false),
  ('New York City', 'Zen Ramen & Sushi', 'Food', 40.75185, -73.98892, null, 'Japanese', null, false),
  ('New York City', 'Oscar Wilde', 'Food', 40.74516, -73.99006, null, 'American', 'Best cocktails and vibe in the city', false),
  ('New York City', 'John’s of Times Square', 'Food', 40.75826, -73.98837, null, null, null, false),
  ('New York City', 'Joe’s Shanghai', 'Food', 40.71567, -73.99669, null, 'Chinese', null, false),
  ('New York City', 'MetLife Stadium', 'Sights', 40.81353, -74.0743, 'East Rutherford', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Upstate New York', 'Duff’s Famous Wings', 'Food', 42.97052, -78.69434, 'Buffalo', 'Chicken', null, false),
  ('Upstate New York', 'Anchor Bar', 'Food', 42.90242, -78.86857, 'Buffalo', 'Bar and grill', null, false),
  ('Upstate New York', 'Bocce Club Pizza', 'Food', 42.9689, -78.81412, 'Amherst', 'Pizza', null, false),
  ('Upstate New York', 'Sorge’s Restaurant', 'Food', 42.14373, -77.05733, 'Corning', 'Burger', null, false),
  ('Upstate New York', 'The Farmhouse at Emmons', 'Food', 42.4635, -75.01245, 'Oneonta', 'American', 'Coming from Ithaca', false),
  ('Upstate New York', 'Rossi Rosticceria Deli', 'Food', 41.704, -73.936, 'Poughkeepsie', null, null, false),
  ('Upstate New York', 'The Del Monte Lodge Renaissance Rochester Hotel & Spa', 'Stays', 43.09348, -77.51493, 'Pittsford', null, 'Fancy hotel', false),
  ('Upstate New York', 'Village Bakery & Cafe', 'Food', 43.09038, -77.51478, 'Pittsford', 'Bakery', 'Best breakfast', false),
  ('Upstate New York', 'Black & Blue Steak and Crab', 'Food', 43.10121, -77.54009, 'Rochester', 'Steakhouse', 'Steak', false),
  ('Upstate New York', 'New York Beer Project', 'Drinks', 43.02542, -77.43704, 'Victor', 'Brewery', null, false),
  ('Upstate New York', 'Dinosaur Bar-B-Que', 'Food', 43.15343, -77.60818, 'Rochester', 'Barbecue', null, false),
  ('Upstate New York', 'Full Belly Deli', 'Food', 43.084, -77.6, 'Henrietta', null, null, false),
  ('Upstate New York', 'Joey’s Pasta House', 'Food', 43.12906, -77.47865, 'Penfield', 'Italian', null, false),
  ('Upstate New York', 'Naan-Tastic', 'Food', 43.08573, -77.62419, 'Rochester', 'Indian', null, false),
  ('Upstate New York', 'The King and I', 'Food', 43.09133, -77.61134, 'Henrietta', 'Thai', null, false),
  ('Upstate New York', 'Fox’s', 'Food', 43.09707, -77.57868, 'Rochester', 'Delicatessen', null, false),
  ('Upstate New York', 'Genesee Brew House', 'Drinks', 43.164, -77.615, 'Rochester', 'Brewery', null, false),
  ('Upstate New York', 'The Owl House', 'Food', 43.15029, -77.601, 'Rochester', 'American', null, false),
  ('Upstate New York', 'Savoia Pastry Shoppe', 'Food', 43.17617, -77.56059, 'Rochester', 'Bakery', null, false),
  ('Upstate New York', 'Twin Elder Brewery', 'Drinks', 42.974, -77.409, 'Victor', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Jersey', 'Jersey Shore', 'Towns', 39.965, -74.312, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Philadelphia', 'Barclay Prime', 'Food', 39.94849, -75.17089, null, 'Steakhouse', 'Get the $100 cheesesteak', false),
  ('Philadelphia', 'Donkey’s Place', 'Food', 39.93157, -75.10222, 'Camden', 'American', null, false),
  ('Philadelphia', 'Osteria', 'Food', 39.96501, -75.16111, null, 'Italian', null, false),
  ('Philadelphia', 'Moshulu', 'Food', 39.94243, -75.14126, null, 'Seafood', null, false),
  ('Philadelphia', 'Zahav', 'Food', 39.94623, -75.14501, null, 'Israeli', null, false),
  ('Philadelphia', 'Louie Louie', 'Food', 39.95339, -75.19597, null, 'French', null, false),
  ('Philadelphia', 'Kalaya Thai Kitchen', 'Food', 39.9756, -75.13311, null, 'Thai', null, false),
  ('Philadelphia', 'Curly’s Comfort Foods', 'Food', 40.16604, -74.87507, 'Levittown', 'Comfort food', null, false),
  ('Philadelphia', 'Bellini', 'Food', 39.94904, -75.16781, null, 'Italian', null, false),
  ('Philadelphia', 'Reading Terminal Market', 'Food', 39.95321, -75.15927, null, 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Outer Banks', 'Beachcombers Tiki Hut', 'Drinks', 35.99925, -75.64779, 'Kill Devil Hills', 'Tiki bar', 'Beachside tiki bar for drinks', false),
  ('Outer Banks', 'Nags Head Pizza Company', 'Food', 35.95477, -75.62286, 'Nags Head', 'Pizza', null, false),
  ('Outer Banks', 'Outer Banks Brewing Station', 'Drinks', 36.00956, -75.65932, 'Kill Devil Hills', 'Brewery', null, false),
  ('Outer Banks', 'Mulligan’s Grille in Historic Cottage Row', 'Food', 35.9565, -75.62492, 'Nags Head', 'Seafood', null, false),
  ('Outer Banks', 'Proof Bakery', 'Food', 36.01089, -75.65978, 'Kill Devil Hills', 'Bakery', null, false),
  ('Outer Banks', 'Biscuits N’ Porn', 'Food', 35.99224, -75.64861, 'Nags Head', null, null, false),
  ('Outer Banks', 'Blue Moon Beach Grill', 'Food', 35.94797, -75.62011, 'Nags Head', 'Seafood', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Raleigh', 'Crank Arm Brewing Company', 'Drinks', 35.7756, -78.64405, null, 'Brewery', null, false),
  ('Raleigh', 'Johnson Street Yacht Club', 'Drinks', 35.78755, -78.64963, null, 'Dive bar', 'Sleepy but awesome', false),
  ('Raleigh', 'Dram & Draught', 'Drinks', 35.78002, -78.64781, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Watts & Ward', 'Drinks', 35.77798, -78.63669, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Whiskey Kitchen', 'Food', 35.77671, -78.64217, null, 'Southern', null, false),
  ('Raleigh', 'Raleigh Beer Garden', 'Drinks', 35.78806, -78.64698, null, 'Beer garden', 'World Record for most beers', false),
  ('Raleigh', 'Dorothea Dix Park', 'Sights', 35.76986, -78.65368, null, null, null, false),
  ('Raleigh', 'The Willard Rooftop Lounge', 'Drinks', 35.78125, -78.64778, null, 'Cocktail bar', null, false),
  ('Raleigh', 'Drive Shack', 'Sights', 35.80136, -78.73913, null, null, null, false),
  ('Raleigh', 'The Avenue Raleigh', 'Drinks', 35.78113, -78.64777, null, 'Bar', null, false),
  ('Raleigh', 'Boxcar Bar + Arcade', 'Sights', 35.77589, -78.64502, null, null, null, false),
  ('Raleigh', 'Oak Steakhouse', 'Food', 35.7784, -78.6459, null, 'Steakhouse', null, false),
  ('Raleigh', 'Morgan Street Food Hall', 'Food', 35.77968, -78.6456, null, null, null, false),
  ('Raleigh', 'AC Hotel by Marriott Raleigh Downtown', 'Stays', 35.78127, -78.64775, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Asheville', 'Burial Beer Co.', 'Drinks', 35.58806, -82.55388, null, 'Brewery', null, false),
  ('Asheville', 'Catawba Brewing Company South Slope Asheville', 'Drinks', 35.58907, -82.55353, null, 'Brewery', null, false),
  ('Asheville', 'Green Man Brewery', 'Drinks', 35.58864, -82.55261, null, 'Brewery', null, false),
  ('Asheville', 'The Omni Grove Park Inn', 'Stays', 35.62064, -82.54228, null, null, null, false),
  ('Asheville', 'Bhramari Brewing Company', 'Drinks', 35.59143, -82.55202, null, 'Brewery', null, false),
  ('Asheville', 'Sierra Nevada Brewing Co.', 'Drinks', 35.43081, -82.5536, 'Mills River', 'Brewery', null, false),
  ('Asheville', 'Wicked Weed Brewing Pub', 'Drinks', 35.59169, -82.55103, null, 'Brewery', null, false),
  ('Asheville', 'Carver’s Maggie Valley Restaurant', 'Food', 35.51193, -83.07631, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Virginia', 'Hollywood’s Restaurant & Bakery', 'Food', 37.35081, -79.94386, 'Roanoke', 'American', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Myrtle Beach', 'Sands Ocean Club Resort', 'Stays', 33.75971, -78.78932, null, null, null, false),
  ('Myrtle Beach', 'Pawleys Island Tavern', 'Food', 33.44093, -79.12731, 'Pawleys Island', 'Seafood', 'The pit', false),
  ('Myrtle Beach', 'Rustic Table', 'Food', 33.44109, -79.12573, 'Pawleys Island', 'Southern', null, false),
  ('Myrtle Beach', 'Surfside Charlies', 'Drinks', 33.60685, -78.98811, 'Surfside Beach', 'Sports bar', null, false),
  ('Myrtle Beach', 'Dagwood’s Deli & Sports Bar', 'Drinks', 33.61809, -78.97645, 'Surfside Beach', 'Sports bar', null, false),
  ('Myrtle Beach', 'Borgata of Surfside', 'Food', 33.61094, -78.98088, 'Surfside Beach', 'American', null, false),
  ('Myrtle Beach', 'Sara J’s Seafood Restaurant', 'Food', 33.5805, -79.00393, 'Murrells Inlet', 'Seafood', null, false),
  ('Myrtle Beach', 'The Pier at Garden City', 'Sights', 33.5767, -78.99858, 'Murrells Inlet', null, null, false),
  ('Myrtle Beach', 'River City Cafe', 'Food', 33.60551, -78.9718, 'Surfside Beach', 'Burger', null, false),
  ('Myrtle Beach', 'Pizza Hyena', 'Food', 33.60531, -78.97248, 'Surfside Beach', 'Pizza', null, false),
  ('Myrtle Beach', 'Benjamin’s Bakery & Cafe', 'Food', 33.61066, -78.98104, 'Surfside Beach', 'Bakery', null, false),
  ('Myrtle Beach', 'J Peters Grill & Bar - Murrells Inlet', 'Food', 33.558, -79.032, 'Murrells Inlet', 'American', null, false),
  ('Myrtle Beach', 'The Murrells Inlet Marsh Walk', 'Sights', 33.556, -79.03, 'Murrells Inlet', null, null, false),
  ('Myrtle Beach', 'Conch Cafe', 'Food', 33.59064, -78.98576, 'Murrells Inlet', 'Seafood', null, false),
  ('Myrtle Beach', 'Surf Diner', 'Food', 33.60492, -78.97183, 'Surfside Beach', 'Diner', null, false),
  ('Myrtle Beach', 'Pier 14 Restaurant & Lounge', 'Food', 33.695, -78.875, null, null, null, false),
  ('Myrtle Beach', 'Tin Roof', 'Food', 33.69632, -78.87508, null, 'Bar and grill', null, false),
  ('Myrtle Beach', 'RipTydz Oceanfront Grille & Rooftop Bar', 'Food', 33.69501, -78.87627, null, 'Seafood', null, false),
  ('Myrtle Beach', 'Costa Coastal Kitchen & Bar', 'Food', 33.54716, -79.04586, 'Murrells Inlet', 'Italian', null, false),
  ('Myrtle Beach', 'Crave Italian Oven & Bar', 'Food', 33.74574, -78.82101, null, 'Italian', null, false),
  ('Myrtle Beach', 'Frank’s & Frank’s Outback', 'Food', 33.43789, -79.12794, 'Pawleys Island', 'Steakhouse', null, false),
  ('Myrtle Beach', 'Bennett’s Calabash Seafood Buffet No. 1', 'Food', 33.81875, -78.69228, 'North Myrtle Beach', 'Seafood', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South Carolina', 'King Street', 'Sights', 32.79234, -79.94126, null, null, null, false),
  ('South Carolina', 'Hardeeville Chicken Lickn', 'Food', 32.26987, -81.08079, 'Hardeeville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Atlanta', 'Aria', 'Food', 33.83872, -84.3719, null, 'American', null, false),
  ('Atlanta', 'New Realm Brewing Co.', 'Drinks', 33.76914, -84.36207, null, null, 'Awesome brewery!', false),
  ('Atlanta', 'TWO urban licks', 'Food', 33.76844, -84.36131, null, 'American', 'Open flame awesome restaurant', false),
  ('Atlanta', 'The Optimist', 'Food', 33.77981, -84.41046, null, 'Seafood', null, false),
  ('Atlanta', 'Hal’s "The Steakhouse"', 'Food', 33.85468, -84.38168, null, 'Steakhouse', null, false),
  ('Atlanta', 'Barcelona Wine Bar', 'Food', 33.76272, -84.35886, null, 'Tapas bar', null, false),
  ('Atlanta', 'Gunshow', 'Food', 33.74067, -84.35809, null, 'American', null, false),
  ('Atlanta', 'MF Sushi', 'Food', 33.76179, -84.35876, null, 'Sushi', null, false),
  ('Atlanta', 'Meehan’s Public House Downtown', 'Drinks', 33.75919, -84.38773, null, 'Irish pub', null, false),
  ('Atlanta', 'Ponce City Market', 'Sights', 33.77231, -84.36581, null, null, null, false),
  ('Atlanta', 'The Vortex Bar & Grill', 'Food', 33.77909, -84.38441, null, 'Bar and grill', null, false),
  ('Atlanta', 'Sweet Hut Bakery & Cafe', 'Food', 33.78014, -84.38398, null, 'Bakery', null, false),
  ('Atlanta', 'Cypress Street Pint & Plate', 'Food', 33.77727, -84.38616, null, 'Gastropub', null, false),
  ('Atlanta', 'The Varsity', 'Food', 33.77157, -84.38932, null, 'Fast food', null, false),
  ('Atlanta', 'Laughing Skull Lounge', 'Sights', 33.77905, -84.38435, null, null, null, false),
  ('Atlanta', 'Sweet Georgia’s Juke Joint', 'Food', 33.75868, -84.38774, null, 'Southern', null, false),
  ('Atlanta', 'Daddy D’z BBQ Joynt', 'Food', 33.74713, -84.37897, null, 'Barbecue', null, false),
  ('Atlanta', 'Edgewood', 'Sights', 33.755, -84.341, null, null, null, false),
  ('Atlanta', 'Buckhead', 'Sights', 33.8389, -84.3801, null, null, null, false),
  ('Atlanta', 'Marcel', 'Food', 33.7857, -84.4123, null, 'Steakhouse', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florida', 'Miami', 'Towns', 25.762, -80.192, null, null, null, false),
  ('Florida', 'Gainesville', 'Towns', 29.652, -82.325, null, null, null, false),
  ('Florida', 'Freddie Patrick Park Boat Ramp, Port Canaveral', 'Sights', 28.40759, -80.59505, 'Cape Canaveral', null, 'Spacex launches', false),
  ('Florida', 'KPOT Korean BBQ & Hot Pot', 'Food', 28.48192, -81.45788, 'Orlando', 'Chinese', null, false),
  ('Florida', 'JW Marriott Orlando Bonnet Creek Resort & Spa', 'Stays', 28.35841, -81.52684, 'Orlando', null, null, false),
  ('Florida', 'Eddie V’s Prime Seafood', 'Food', 28.44942, -81.48369, 'Orlando', 'Steakhouse', null, false),
  ('Florida', 'Old’s Havana Cuban Bar & Cocina', 'Food', 25.76563, -80.21924, 'Miami', 'Cuban', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Key West', 'Edward B. Knight Pier', 'Sights', 24.546, -81.784, null, null, null, false),
  ('Key West', 'USCGC Ingham Maritime Museum', 'Sights', 24.55217, -81.80775, null, null, null, false),
  ('Key West', 'Truman Waterfront Park', 'Sights', 24.55212, -81.80677, null, null, null, false),
  ('Key West', 'Simonton Beach', 'Sights', 24.56181, -81.80558, null, null, null, false),
  ('Key West', 'Ana’s Café Cubano', 'Food', 24.55987, -81.80417, null, 'Cuban', null, false),
  ('Key West', 'Willie T’s', 'Food', 24.55529, -81.80227, null, 'Bar and grill', null, false),
  ('Key West', 'Keys Fisheries', 'Food', 24.71401, -81.09302, 'Marathon', 'Seafood', null, false),
  ('Key West', 'No Name Pub', 'Drinks', 24.69815, -81.35123, 'Big Pine Key', 'Pizza', null, false),
  ('Key West', 'Lola’s Bistro Key West', 'Food', 24.55378, -81.79939, null, 'Italian', null, false),
  ('Key West', 'Santiago’s Bodega', 'Food', 24.55099, -81.80383, null, 'Tapas bar', null, false),
  ('Key West', 'Truman Little White House', 'Sights', 24.55629, -81.80682, null, null, null, false),
  ('Key West', 'The Key West Butterfly and Nature Conservatory', 'Sights', 24.5476, -81.79677, null, null, null, false),
  ('Key West', 'Fort Zachary Taylor Beach area', 'Sights', 24.545, -81.81, null, null, null, false),
  ('Key West', 'Moondog Cafe', 'Food', 24.55153, -81.80113, null, null, 'Breakfast', false),
  ('Key West', 'Green Parrot Bar', 'Drinks', 24.5541, -81.80298, null, 'Dive bar', null, false),
  ('Key West', 'Mr. Z’s', 'Food', 24.55502, -81.80189, null, 'Sandwich shop', 'Late night pie', false),
  ('Key West', 'Smathers Beach', 'Sights', 24.55198, -81.7688, null, null, 'Busy, fun beach for day drinks', false),
  ('Key West', 'Alonzo’s Oyster Bar', 'Food', 24.56162, -81.80361, null, 'Seafood', null, false),
  ('Key West', 'Key West International Airport', 'Travel', 24.55369, -81.7553, null, null, null, false),
  ('Key West', 'Rick’s Bar', 'Drinks', 24.55886, -81.80522, null, 'Bar', null, false),
  ('Key West', 'Sloppy Joe’s Bar', 'Drinks', 24.55909, -81.80497, null, 'Bar', null, false),
  ('Key West', 'Prime Steakhouse', 'Food', 24.56144, -81.79929, null, 'Steakhouse', 'Steak dinner night', false),
  ('Key West', 'Latitudes', 'Food', 24.563, -81.814, null, null, 'Dinner option', false),
  ('Key West', 'Hog’s Breath Saloon', 'Food', 24.55951, -81.80615, null, 'Bar and grill', 'Key Lime Shooters', false),
  ('Key West', 'Sunset Celebration at Mallory Square', 'Sights', 24.56, -81.808, null, null, 'Sunset street performers', false),
  ('Key West', 'Irish Kevin’s', 'Drinks', 24.55877, -81.80488, null, 'Irish pub', null, false),
  ('Key West', 'Smallest Bar', 'Drinks', 24.55938, -81.80559, null, 'Bar', null, false),
  ('Key West', 'Southernmost Point of the Continental U.S.A.', 'Sights', 24.54653, -81.7975, null, null, null, false),
  ('Key West', 'Blue Heaven', 'Food', 24.55169, -81.80269, null, 'Caribbean', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Nashville', 'Hattie B’s Hot Chicken - Nashville - Midtown', 'Food', 36.15141, -86.79668, null, 'Southern', null, false),
  ('Nashville', 'Nashville Underground', 'Food', 36.1618, -86.77448, null, 'Southern', null, false),
  ('Nashville', 'Fifth + Broadway', 'Shops', 36.16052, -86.77969, null, null, 'Food hall pretty sweet', false),
  ('Nashville', 'The 404 Kitchen', 'Food', 36.152, -86.785, null, null, null, false),
  ('Nashville', 'The Mockingbird', 'Food', 36.15768, -86.78826, null, 'Diner', null, false),
  ('Nashville', 'The Southern Steak & Oyster', 'Food', 36.15981, -86.7747, null, 'Steakhouse', null, false),
  ('Nashville', 'The Twelve Thirty Club', 'Drinks', 36.16042, -86.77904, null, 'Cocktail bar', null, false),
  ('Nashville', 'Hattie B’s Hot Chicken - Nashville - Lower Broadway', 'Food', 36.16029, -86.77945, null, 'Chicken', null, false),
  ('Nashville', 'Kid Rock’s Big Ass Honky Tonk Rock N’ Roll Steakhouse', 'Food', 36.16143, -86.77579, null, 'Steakhouse', 'Live music is good', false),
  ('Nashville', 'Jason Aldean’s Kitchen + Rooftop Bar', 'Food', 36.16121, -86.77623, null, 'Bar and grill', 'Rooftop bar', false),
  ('Nashville', 'Oak Steakhouse', 'Food', 36.15563, -86.78024, null, 'Steakhouse', 'Expensive but good', false),
  ('Nashville', 'Tootsies Orchid Lounge', 'Drinks', 36.16081, -86.77822, null, 'Bar', 'Good live music', false),
  ('Nashville', 'AC Hotel by Marriott Nashville Downtown', 'Stays', 36.156, -86.775, null, null, null, false),
  ('Nashville', 'Martin’s Bar-B-Que Joint', 'Food', 36.15669, -86.77414, null, 'Barbecue', 'Best BBQ nearby', false),
  ('Nashville', 'Bourbon Street Blues and Boogie Bar', 'Drinks', 36.16449, -86.77878, null, null, 'Best live music, book in advance', false),
  ('Nashville', 'Dierks Bentley’s Whiskey Row - Nashville', 'Drinks', 36.16111, -86.77743, null, 'Bar', 'Rooftop bar is best', false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Orleans', 'Tipitina’s', 'Sights', 29.91733, -90.10088, null, null, null, false),
  ('New Orleans', 'Pat O’Brien’s', 'Food', 29.958, -90.065, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Tropical Isle', 'Drinks', 29.95909, -90.06526, null, 'Cocktail bar', null, false),
  ('New Orleans', 'Lafitte’s Blacksmith Shop Bar', 'Drinks', 29.96102, -90.0636, null, 'Bar', null, false),
  ('New Orleans', 'Port of Call', 'Food', 29.96443, -90.06171, null, 'Steakhouse', null, false),
  ('New Orleans', 'Molly’s at the Market', 'Drinks', 29.96006, -90.05988, null, 'Dive bar', null, false),
  ('New Orleans', 'Cafe Du Monde French Market', 'Food', 29.95784, -90.06152, null, 'Coffee shop', null, false),
  ('New Orleans', 'Muriel’s Jackson Square', 'Food', 29.95845, -90.06312, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'K-Paul’s Louisiana Kitchen', 'Food', 29.95528, -90.06548, null, 'Cajun and Creole', null, true),
  ('New Orleans', 'Restaurant Rebirth', 'Food', 29.94354, -90.06531, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Mike Anderson’s Seafood', 'Food', 29.94437, -90.06208, null, 'Seafood', null, false),
  ('New Orleans', 'Mosca’s', 'Food', 29.91117, -90.22929, 'Westwego', 'Italian', null, false),
  ('New Orleans', 'Mike Serio’s Po-Boys & Deli', 'Food', 29.953, -90.07, null, 'Sandwich shop', null, false),
  ('New Orleans', 'Coop’s Place', 'Food', 29.96013, -90.05982, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Cafe Maspero', 'Food', 29.95599, -90.06354, null, 'Cajun and Creole', null, false),
  ('New Orleans', 'Mother’s Restaurant', 'Food', 29.94894, -90.06704, null, 'Cajun and Creole', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Austin', 'Zilker Brewing Company and Taproom', 'Drinks', 30.26221, -97.72452, null, 'Brewery', null, false),
  ('Austin', 'Suerte', 'Food', 30.26228, -97.72327, null, 'Mexican', null, false),
  ('Austin', 'Las Trancas Taco Stand', 'Food', 30.25972, -97.73172, null, 'Taco', null, false),
  ('Austin', 'Hotel San José', 'Stays', 30.25069, -97.74951, null, null, null, false),
  ('Austin', 'Terry Black’s Barbecue', 'Food', 30.25973, -97.75489, null, 'Barbecue', null, false),
  ('Austin', 'Barton Springs Municipal Pool', 'Sights', 30.26416, -97.77021, null, null, null, false),
  ('Austin', 'The Driskill Bar', 'Drinks', 30.269, -97.742, null, null, null, false),
  ('Austin', 'Cheers Shot Bar', 'Drinks', 30.26694, -97.73864, null, 'Cocktail bar', null, false),
  ('Austin', 'The Oasis On Lake Travis', 'Food', 30.40563, -97.87413, null, 'Tex-Mex', null, false),
  ('Austin', 'Uchi', 'Food', 30.25754, -97.75979, null, 'Sushi', null, false),
  ('Austin', 'Banger’s Sausage House & Beer Garden', 'Drinks', 30.25898, -97.73861, null, 'Beer garden', null, false),
  ('Austin', 'Austin Motel', 'Stays', 30.25171, -97.74919, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dallas', 'Perry’s Steakhouse & Grille', 'Food', 32.79042, -96.80147, null, 'Steakhouse', null, false),
  ('Dallas', 'Rattlesnake Bar', 'Drinks', 32.79234, -96.8036, null, 'Bar', null, false),
  ('Dallas', 'Warwick Melrose - Dallas', 'Stays', 32.80889, -96.8092, null, null, null, false),
  ('Dallas', 'The Tipsy Alchemist', 'Drinks', 32.79423, -96.8062, null, 'Cocktail bar', null, false),
  ('Dallas', 'LARK on the Park', 'Food', 32.78963, -96.80184, null, null, null, true),
  ('Dallas', 'The Joule', 'Stays', 32.78077, -96.79864, null, null, null, false),
  ('Dallas', 'Midnight Rambler', 'Drinks', 32.78069, -96.79845, null, 'Cocktail bar', null, false),
  ('Dallas', 'Rex’s Seafood and Market', 'Food', 32.778, -96.79, null, 'Seafood market', null, false),
  ('Dallas', 'Hard Eight BBQ', 'Food', 32.95443, -97.00989, 'Coppell', 'Barbecue', null, false),
  ('Dallas', 'SpringHill Suites by Marriott Dallas Downtown/West End', 'Stays', 32.78288, -96.80651, null, null, null, false),
  ('Dallas', 'Hyatt House Dallas/Uptown', 'Stays', 32.79503, -96.80996, null, null, null, false),
  ('Dallas', 'Dallas Marriott Las Colinas', 'Stays', 32.87216, -96.9418, 'Irving', null, null, false),
  ('Dallas', 'STIRR', 'Drinks', 32.78422, -96.78324, null, 'Cocktail bar', null, false),
  ('Dallas', 'Happiest Hour', 'Drinks', 32.79104, -96.80675, null, 'Sports bar', null, false),
  ('Dallas', 'Katy Trail Ice House', 'Drinks', 32.8008, -96.80748, null, 'Beer garden', null, false),
  ('Dallas', 'Trophy Room', 'Drinks', 32.798, -96.801, null, null, null, false),
  ('Dallas', 'Lockhart Smokehouse BBQ', 'Food', 32.74933, -96.82847, null, 'Barbecue', null, false),
  ('Dallas', 'Pecan Lodge', 'Food', 32.78375, -96.78385, null, 'Barbecue', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Chicago', 'Midōsuji', 'Food', 41.88165, -87.62495, null, 'Sushi', 'Great Sushi', false),
  ('Chicago', 'The Aviary', 'Drinks', 41.88651, -87.65199, null, 'Cocktail bar', 'BEST cocktails', false),
  ('Chicago', 'El Che Steakhouse & Bar', 'Food', 41.883, -87.64919, null, 'Steakhouse', 'Wood fired Argentina steaks', false),
  ('Chicago', 'Momotaro', 'Food', 41.88582, -87.6485, null, 'Japanese', null, false),
  ('Chicago', 'Mr. Beef', 'Food', 41.89445, -87.63727, null, 'Sandwich shop', null, false),
  ('Chicago', 'Al’s #1 Italian Beef', 'Food', 41.89232, -87.63422, null, 'Fast food', null, false),
  ('Chicago', 'Brando’s Speakeasy', 'Drinks', 41.87727, -87.62915, null, 'Cocktail bar', null, false),
  ('Chicago', 'SUSHI DOKKU Japanese Restaurant', 'Food', 41.88408, -87.64853, null, 'Sushi', null, false),
  ('Chicago', 'Tanuki Sushi & Grill', 'Food', 41.93655, -87.65412, null, 'Sushi', null, false),
  ('Chicago', 'Headquarters Beercade', 'Sights', 41.89718, -87.63489, null, null, null, false),
  ('Chicago', 'Watershed Bar', 'Drinks', 41.89268, -87.62797, null, 'Cocktail bar', null, false),
  ('Chicago', 'Blind Barber', 'Drinks', 41.8869, -87.65175, null, 'Barber', 'Speakeasy', false),
  ('Chicago', 'Duke Of Perth', 'Drinks', 41.93363, -87.6443, null, 'Pub', null, false),
  ('Chicago', 'Cafe Ba-Ba-Reeba!', 'Food', 41.91896, -87.64873, null, 'Tapas bar', null, false),
  ('Chicago', 'Giordano’s', 'Food', 41.86456, -87.62431, null, 'Pizza', null, false),
  ('Chicago', 'South Loop - Lou Malnati’s Pizzeria', 'Food', 41.87159, -87.62737, null, 'Pizza', null, false),
  ('Chicago', 'The Green Door Tavern', 'Drinks', 41.89465, -87.63726, null, 'Cocktail bar', null, false),
  ('Chicago', 'Barrio', 'Food', 41.8891, -87.63048, null, 'Mexican', null, false),
  ('Chicago', 'Tanta Chicago', 'Food', 41.892, -87.632, null, 'Vegetarian', null, false),
  ('Chicago', 'Cerise Rooftop', 'Drinks', 41.88592, -87.62614, null, 'Bar', null, false),
  ('Chicago', 'LH Rooftop', 'Drinks', 41.88774, -87.62531, null, 'Cocktail bar', null, false),
  ('Chicago', 'The Signature Room at the 95th', 'Food', 41.89882, -87.62302, null, 'American', null, true),
  ('Chicago', 'The Blackstone, Autograph Collection', 'Stays', 41.87338, -87.62456, null, null, null, false),
  ('Chicago', 'Three Dots and a Dash', 'Drinks', 41.89021, -87.63082, null, 'Tiki bar', null, false),
  ('Chicago', 'The Franklin Room', 'Food', 41.89443, -87.63554, null, 'American', null, false),
  ('Chicago', 'Prime & Provisions', 'Food', 41.88666, -87.63287, null, 'Steakhouse', null, false),
  ('Chicago', 'Gilt Bar', 'Drinks', 41.889, -87.635, null, null, null, false),
  ('Chicago', 'Hyatt Centric The Loop Chicago', 'Stays', 41.88082, -87.63117, null, null, null, false),
  ('Chicago', 'Gibsons Bar & Steakhouse', 'Food', 41.90138, -87.62805, null, 'Steakhouse', null, false),
  ('Chicago', 'Duck Duck Goat', 'Food', 41.88662, -87.64971, null, 'Chinese', null, false),
  ('Chicago', 'The Green Mill', 'Drinks', 41.96908, -87.65983, null, 'Cocktail bar', null, false),
  ('Chicago', 'Buddy Guy’s Legends', 'Sights', 41.87303, -87.62608, null, null, null, false),
  ('Chicago', 'The Second City', 'Sights', 41.91145, -87.63517, null, null, null, false),
  ('Chicago', 'The Publican', 'Food', 41.88663, -87.64886, null, 'American', null, false),
  ('Chicago', 'Girl & The Goat', 'Food', 41.88415, -87.64795, null, 'American', null, false),
  ('Chicago', 'Frontera Grill', 'Food', 41.89052, -87.63083, null, 'Mexican', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cincinnati', 'Eckerlin’s Meats', 'Food', 39.11553, -84.51905, null, 'Butcher shop', 'Get the goetta sandwich for breakfast', false),
  ('Cincinnati', 'Findlay Market', 'Food', 39.11531, -84.51908, null, 'Farmers market', null, false),
  ('Cincinnati', 'Eli’s BBQ - Findlay', 'Food', 39.11502, -84.5196, null, 'Barbecue', 'BBQ', false),
  ('Cincinnati', 'Zundo Ramen and Donburi', 'Food', 39.10776, -84.51901, null, 'Japanese', null, false),
  ('Cincinnati', 'Queen City Radio', 'Drinks', 39.10779, -84.51914, null, 'Bar', null, false),
  ('Cincinnati', 'Kanji OTR', 'Food', 39.11505, -84.51991, null, 'Korean', 'Good Korean', false),
  ('Cincinnati', 'The Pickled Pig', 'Food', 39.1262, -84.49597, null, 'Delicatessen', 'Homemade smoked meats', false),
  ('Cincinnati', 'Losanti', 'Food', 39.11043, -84.51705, null, 'Steakhouse', 'Steak', false),
  ('Cincinnati', 'Nicola’s', 'Food', 39.11211, -84.51063, null, 'Italian', 'Good Italian good steak', false),
  ('Cincinnati', 'Roji', 'Food', 39.10599, -84.51331, null, 'Japanese', null, false),
  ('Cincinnati', 'Madonna’s Bar & Grill', 'Food', 39.10369, -84.51324, null, 'Bar and grill', null, false),
  ('Cincinnati', 'TQL Stadium', 'Sights', 39.11099, -84.52229, null, null, null, false),
  ('Cincinnati', 'Great American Ball Park', 'Sights', 39.09723, -84.50654, null, null, null, false),
  ('Cincinnati', 'American Queen Paddle Wheel', 'Sights', 39.0966, -84.50504, null, null, null, false),
  ('Cincinnati', 'Eden Park Overlook', 'Sights', 39.117, -84.487, null, null, null, false),
  ('Cincinnati', 'Mirror Lake', 'Sights', 39.113, -84.494, null, null, null, false),
  ('Cincinnati', 'Cincinnati Art Museum', 'Sights', 39.11447, -84.49731, null, null, null, false),
  ('Cincinnati', 'The Lübecker', 'Food', 39.1078, -84.51919, null, 'Food truck stand', null, false),
  ('Cincinnati', 'Sotto', 'Food', 39.10289, -84.51111, null, 'Italian', null, false),
  ('Cincinnati', 'Jeff Ruby’s Steakhouse', 'Food', 39.1016, -84.51324, null, 'Steakhouse', null, false),
  ('Cincinnati', 'Moerlein Lager House', 'Food', 39.09636, -84.50873, null, null, null, false),
  ('Cincinnati', 'Pins Mechanical Co.', 'Sights', 39.10853, -84.51128, null, null, null, false),
  ('Cincinnati', 'The Eagle OTR', 'Food', 39.11069, -84.51526, null, 'Comfort food', null, false),
  ('Cincinnati', 'Primavista', 'Food', 39.10597, -84.55659, null, 'Italian', null, false),
  ('Cincinnati', 'Rhinegeist Brewery', 'Drinks', 39.11726, -84.5202, null, 'Brewery', null, false),
  ('Cincinnati', 'Montgomery Inn', 'Food', 39.22731, -84.35436, 'Montgomery', 'Barbecue', null, false),
  ('Cincinnati', 'Montgomery Inn The Boathouse', 'Food', 39.10401, -84.49461, null, 'Barbecue', null, false),
  ('Cincinnati', 'Deeper Roots Coffee', 'Food', 39.09917, -84.51861, null, 'Coffee shop', 'Coffee', false),
  ('Cincinnati', 'Incline Public House', 'Food', 39.10539, -84.55681, null, 'Gastropub', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Indianapolis', 'JW Marriott Indianapolis', 'Stays', 39.76634, -86.16823, null, null, null, false),
  ('Indianapolis', 'St. Elmo Steak House', 'Food', 39.76482, -86.15977, null, 'Steakhouse', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Detroit', 'The Monarch Club', 'Drinks', 42.3354, -83.04878, null, 'Cocktail bar', null, false),
  ('Detroit', 'Vicente’s Cuban Cuisine', 'Food', 42.33447, -83.04701, null, 'Cuban', null, false),
  ('Detroit', 'Candy Bar', 'Drinks', 42.33583, -83.04854, null, 'Cocktail bar', null, false),
  ('Detroit', 'The Brakeman', 'Food', 42.33509, -83.04863, null, 'Gastropub', null, false),
  ('Detroit', 'Prime + Proper', 'Food', 42.33239, -83.0492, null, 'Steakhouse', null, false),
  ('Detroit', 'Olin Bar & Kitchen', 'Food', 42.33459, -83.04796, null, 'Bar and grill', null, false),
  ('Detroit', 'Joe Muer Seafood', 'Food', 42.32794, -83.04007, null, 'Seafood', null, false),
  ('Detroit', 'London Chop House', 'Food', 42.32935, -83.04761, null, 'Steakhouse', null, false),
  ('Detroit', 'Ford Field', 'Sights', 42.33993, -83.04571, null, null, null, false),
  ('Detroit', 'Detroit Foundation Hotel', 'Stays', 42.32828, -83.04832, null, null, null, false),
  ('Detroit', 'Westin Book Cadillac Hotel', 'Stays', 42.33205, -83.05043, null, null, null, false),
  ('Detroit', 'Hollywood Casino at Greektown', 'Sights', 42.33687, -83.03927, null, null, null, false),
  ('Detroit', 'Chartreuse Kitchen & Cocktails', 'Food', 42.36051, -83.06605, null, 'Tapas bar', null, false),
  ('Detroit', 'Xochimilco Restaurant', 'Food', 42.32316, -83.08496, null, 'Mexican', null, false),
  ('Detroit', 'Green Dot Stables', 'Food', 42.32182, -83.07158, null, 'American', null, false),
  ('Detroit', 'Checker Bar Detroit', 'Food', 42.33129, -83.04409, null, 'Bar and grill', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Fort Collins', 'Pinball Jones', 'Sights', 40.58728, -105.07648, null, null, null, false),
  ('Fort Collins', 'The Bean Cycle', 'Food', 40.58777, -105.07453, null, 'Coffee shop', null, false),
  ('Fort Collins', 'The Elizabeth Hotel, Autograph Collection', 'Stays', 40.58755, -105.07382, null, null, null, false),
  ('Fort Collins', 'The Still Whiskey Steaks', 'Food', 40.58815, -105.07724, null, 'Steakhouse', null, false),
  ('Fort Collins', 'Sonny Lubick Steakhouse', 'Food', 40.58661, -105.0772, null, 'Steakhouse', null, false),
  ('Fort Collins', 'The Regional', 'Food', 40.58645, -105.07864, null, 'Comfort food', null, false),
  ('Fort Collins', 'RARE Italian', 'Food', 40.58677, -105.07734, null, 'Italian', null, false),
  ('Fort Collins', 'Elliot’s Martini Bar', 'Drinks', 40.58853, -105.07457, null, 'Cocktail bar', null, false),
  ('Fort Collins', 'DC Oakes Brewhouse And Eatery', 'Drinks', 40.52277, -105.01174, null, 'Brewery', null, false),
  ('Fort Collins', 'Austin’s American Grill', 'Food', 40.5872, -105.0774, null, 'American', null, false),
  ('Fort Collins', 'Los Chingones', 'Food', 40.523, -105.012, null, null, null, false),
  ('Fort Collins', 'Rally5 Crafted Eats & Bar', 'Drinks', 40.52357, -105.0342, null, 'Sports bar', null, false),
  ('Fort Collins', 'Masa Hibachi Steakhouse & Sushi', 'Food', 40.52372, -105.03341, null, 'Japanese', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Las Vegas', 'Delilah', 'Food', 36.12721, -115.16523, null, 'American', null, false),
  ('Las Vegas', 'Best Friend', 'Food', 36.10492, -115.17359, null, 'Korean', null, false),
  ('Las Vegas', 'Bellagio Hotel & Casino', 'Stays', 36.11298, -115.17712, null, null, null, false),
  ('Las Vegas', 'Javier’s', 'Drinks', 36.107, -115.176, null, 'Mexican', null, false),
  ('Las Vegas', 'CATCH', 'Food', 36.1085, -115.17601, null, 'Seafood', null, false),
  ('Las Vegas', 'Sushi Roku Las Vegas', 'Food', 36.11868, -115.17347, null, 'Sushi', null, false),
  ('Las Vegas', 'Osaka Sunset', 'Food', 36.12616, -115.2153, null, 'Tapas bar', null, false),
  ('Las Vegas', 'Nobu Caesars Palace Las Vegas', 'Stays', 36.117, -115.175, null, null, null, false),
  ('Las Vegas', 'Bouchon at The Venetian', 'Food', 36.1211, -115.16952, null, 'French', null, false),
  ('Las Vegas', 'Gordon Ramsay Steak', 'Food', 36.113, -115.171, null, 'Steakhouse', null, false),
  ('Las Vegas', 'Amalfi by Bobby Flay', 'Food', 36.11705, -115.17472, null, 'Italian', null, false),
  ('Las Vegas', 'Las Vegas Marriott', 'Stays', 36.13197, -115.15717, null, null, null, false),
  ('Las Vegas', 'Momofuku', 'Food', 36.1101, -115.17413, null, 'Asian fusion', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Los Angeles', 'Roy’s Restaurant', 'Food', 33.80361, -117.91179, 'Anaheim', 'Hawaiian', null, false),
  ('Los Angeles', 'The Pier House', 'Food', 33.97918, -118.46672, 'Marina del Rey', null, null, false),
  ('Los Angeles', 'The Venice Whaler', 'Food', 33.97898, -118.46668, null, 'Bar and grill', null, false),
  ('Los Angeles', 'Yamashiro Hollywood', 'Food', 34.10572, -118.3421, null, 'Japanese', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Diego', 'USS Midway Museum', 'Sights', 32.7138, -117.17503, null, null, null, false),
  ('San Diego', 'San Diego Zoo', 'Sights', 32.73604, -117.15099, null, null, null, false),
  ('San Diego', 'Lahaina Beach House', 'Food', 32.79171, -117.25521, null, 'Bar and grill', null, false),
  ('San Diego', 'Catamaran Resort Hotel and Spa', 'Stays', 32.78996, -117.25273, null, null, null, false),
  ('San Diego', 'PB Shore Club', 'Drinks', 32.794, -117.256, null, 'Pub', null, false),
  ('San Diego', 'Palmys Cafe', 'Food', 32.79838, -117.2524, null, 'Cafe', null, false),
  ('San Diego', 'Clayton’s Coffee Shop', 'Food', 32.6859, -117.17956, 'Coronado', 'Diner', null, false),
  ('San Diego', 'The Duck Dive', 'Food', 32.79855, -117.25626, null, 'American', null, false),
  ('San Diego', 'La Perla De Michoacán', 'Food', 32.798, -117.256, null, null, null, false),
  ('San Diego', 'Oscars Mexican Seafood', 'Food', 32.79845, -117.25649, null, 'Mexican', null, false),
  ('San Diego', 'King and Queen Cantina', 'Drinks', 32.72063, -117.16953, null, 'Cocktail bar', null, false),
  ('San Diego', 'Landini’s Pizzeria', 'Food', 32.72403, -117.1684, null, 'Pizza', null, false),
  ('San Diego', 'Harumama Noodles + Buns (Little Italy)', 'Food', 32.725, -117.168, null, null, null, false),
  ('San Diego', 'The Double Deuce', 'Food', 32.7137, -117.15953, null, 'Bar and grill', null, false),
  ('San Diego', 'Hotel Republic San Diego, Autograph Collection', 'Stays', 32.71743, -117.16688, null, null, null, false),
  ('San Diego', 'Pacific Terrace Hotel', 'Stays', 32.79942, -117.25779, null, null, null, false),
  ('San Diego', 'Din Tai Fung', 'Food', 32.872, -117.212, null, 'Dim sum', null, false),
  ('San Diego', 'Brigantine Seafood & Oyster Bar', 'Food', 32.72, -117.174, null, 'Seafood', null, false),
  ('San Diego', 'Mavericks Beach Club', 'Food', 32.79688, -117.25456, null, 'Bar and grill', null, false),
  ('San Diego', 'False Idol', 'Drinks', 32.72079, -117.16891, null, 'Tiki bar', null, false),
  ('San Diego', 'Craft & Commerce', 'Food', 32.72073, -117.16886, null, null, null, false),
  ('San Diego', 'The Grass Skirt', 'Drinks', 32.79554, -117.25266, null, 'Tiki bar', null, false),
  ('San Diego', 'Seneca Trattoria', 'Food', 32.71613, -117.17195, null, 'Italian', null, false),
  ('San Diego', 'The Henry', 'Food', 32.68479, -117.1794, 'Coronado', 'American', null, false),
  ('San Diego', 'Born and Raised', 'Food', 32.72463, -117.16841, null, 'Steakhouse', null, false),
  ('San Diego', 'Torrey Pines State Beach', 'Sights', 32.93718, -117.26166, null, null, null, false),
  ('San Diego', 'Ho Chi Minh Trail - Beach Access', 'Sights', 32.884, -117.253, null, null, null, false),
  ('San Diego', 'Woody’s Breakfast And Burgers', 'Food', 32.79094, -117.25506, null, 'Breakfast and brunch', null, false),
  ('San Diego', 'Enoteca Adriano', 'Food', 32.80337, -117.25387, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alaska', 'Flattop Mountain', 'Sights', 61.09056, -149.66528, null, null, null, false),
  ('Alaska', 'Winner Creek Trail', 'Sights', 60.963, -149.106, null, null, null, false),
  ('Alaska', 'Alaska Wildlife Conservation Center', 'Sights', 60.825, -148.983, null, null, null, false),
  ('Alaska', 'White Spot Cafe', 'Food', 61.21866, -149.88381, 'Anchorage', 'Diner', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Montréal', 'Le Cathcart', 'Food', 45.50116, -73.56892, null, null, null, false),
  ('Montréal', 'Hôtel Alt Montréal', 'Stays', 45.49307, -73.55717, null, null, null, false),
  ('Montréal', 'Joverse', 'Drinks', 45.50557, -73.55705, null, 'Nightlife venue', null, false),
  ('Montréal', 'Philemon Bar', 'Drinks', 45.50406, -73.55471, null, 'Wine bar', null, false),
  ('Montréal', 'Soubois', 'Drinks', 45.50058, -73.57489, null, 'Cocktail bar', null, false),
  ('Montréal', 'Bord’Elle Boutique Bar & Eatery', 'Drinks', 45.50192, -73.55975, null, 'Cocktail bar', null, false),
  ('Montréal', 'Somwhr Liquor Lounge', 'Drinks', 45.50169, -73.55929, null, 'Lounge', null, false),
  ('Montréal', 'Don B Comber', 'Drinks', 45.51396, -73.573, null, 'Dive bar', null, false),
  ('Montréal', 'Flyjin', 'Food', 45.50159, -73.55668, null, 'Asian fusion', null, false),
  ('Montréal', 'Cloakroom Bar', 'Drinks', 45.49946, -73.57784, null, 'Cocktail bar', null, false),
  ('Montréal', 'The Coldroom', 'Drinks', 45.50716, -73.55315, null, 'Cocktail bar', null, false),
  ('Montréal', 'Le Bremner', 'Food', 45.5094, -73.55171, null, 'Seafood', null, false),
  ('Montréal', 'Grinder Viandes & Vins', 'Food', 45.48884, -73.56808, null, 'Steakhouse', null, false),
  ('Montréal', 'Foxy', 'Food', 45.48944, -73.5676, null, 'Steakhouse', null, false),
  ('Montréal', 'Le Bon Vivant', 'Food', 45.4819, -73.57716, null, 'Gastropub', null, false),
  ('Montréal', 'Montréal-Pierre Elliott Trudeau International Airport', 'Travel', 45.466, -73.745, null, null, null, false),
  ('Montréal', 'Le Centre Sheraton Montreal Hotel', 'Stays', 45.4978, -73.5714, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Québec City', 'Restaurant La Buche', 'Food', 46.81128, -71.20803, null, 'Canadian', null, false),
  ('Québec City', 'Chez Boulay-bistro boréal', 'Food', 46.81397, -71.21076, null, 'Regional', null, false),
  ('Québec City', 'Chez Ashton', 'Food', 46.81435, -71.21037, null, 'Fast food', null, false),
  ('Québec City', 'L’Atelier', 'Food', 46.80636, -71.21672, null, 'Gastropub', null, false),
  ('Québec City', 'Voltigeurs de Québec Armoury', 'Sights', 46.80667, -71.21373, null, null, null, false),
  ('Québec City', 'Hôtel Le Concorde Québec', 'Stays', 46.8053, -71.21718, null, null, null, false),
  ('Québec City', 'Hôtel Château Laurier', 'Stays', 46.80646, -71.21491, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Ottawa', 'Ottawa', 'Towns', 45.422, -75.697, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Monterrey', 'Topgolf Monterrey', 'Sights', 25.667, -100.384, 'San Pedro Garza García', null, null, false),
  ('Monterrey', 'Meseta del Pinal', 'Sights', 25.604, -100.331, null, null, null, false),
  ('Monterrey', 'Vereda al Copete de las Águilas', 'Sights', 25.594, -100.335, null, null, null, false),
  ('Monterrey', 'Museo del Acero Horno 3', 'Sights', 25.67611, -100.28257, null, null, null, false),
  ('Monterrey', 'Mochomos', 'Food', 25.6507, -100.33323, 'San Pedro Garza García', 'Steakhouse', null, false),
  ('Monterrey', 'El Lingote', 'Food', 25.67608, -100.28242, null, null, null, false),
  ('Monterrey', 'Cosmo San Pedro', 'Drinks', 25.65994, -100.36749, 'San Pedro Garza García', 'Dance club', null, false),
  ('Monterrey', 'Los Fresnos Restaurante (Suc. San Pedro)', 'Food', 25.65201, -100.33347, 'San Pedro Garza García', 'Mexican', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Querétaro', 'Hotel Hacienda Jurica by Brisas', 'Stays', 20.67529, -100.45518, null, null, null, false),
  ('Querétaro', 'Santiago de Querétaro', 'Sights', 20.589, -100.39, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cancún', 'Cancún', 'Towns', 21.162, -86.852, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dominican Republic', 'Punta Cana', 'Towns', 18.555, -68.372, null, null, null, false),
  ('Dominican Republic', 'Santo Domingo Province', 'Work', 18.51, -69.84, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Paris', 'Le Flash', 'Drinks', 48.83204, 2.32756, null, 'Pub', null, false),
  ('Paris', 'Les enfants du marché', 'Food', 48.86273, 2.36209, null, 'French', null, false),
  ('Paris', 'Jixiao’s Buns', 'Food', 48.85411, 2.34333, null, 'Chinese', null, false),
  ('Paris', 'Pâtisserie Désiré', 'Food', 48.831, 2.328, null, null, null, false),
  ('Paris', 'Fontainebleau', 'Sights', 48.40389, 2.69994, null, null, null, false),
  ('Paris', 'Provins', 'Sights', 48.56023, 3.29918, null, null, null, false),
  ('Paris', 'Palace of Versailles', 'Sights', 48.80483, 2.12033, 'Versailles', null, null, false),
  ('Paris', 'The Caféothèque of Paris', 'Food', 48.85442, 2.35577, null, 'Cafe', null, false),
  ('Paris', 'Café Daguerre', 'Food', 48.83338, 2.33141, null, 'French', null, false),
  ('Paris', 'Trois Fois plus de Piment', 'Food', 48.86285, 2.35243, null, 'Chinese', null, false),
  ('Paris', 'Les Ombres', 'Food', 48.86154, 2.29866, null, 'French', null, false),
  ('Paris', 'Flesh', 'Food', 48.88231, 2.3331, null, 'Barbecue', null, false),
  ('Paris', 'The Beast', 'Food', 48.87, 2.38, null, null, null, false),
  ('Paris', 'Ten Belles Bread', 'Food', 48.85761, 2.3737, null, 'Bakery', null, false),
  ('Paris', 'Comme à Lisbonne', 'Food', 48.85671, 2.35636, null, 'Portuguese', null, false),
  ('Paris', 'Le BHV Marais', 'Shops', 48.857, 2.352, null, null, null, false),
  ('Paris', 'Printemps Haussmann', 'Shops', 48.8741, 2.32809, null, null, null, false),
  ('Paris', 'Mandarin Oriental, Paris', 'Stays', 48.86699, 2.32718, null, null, null, false),
  ('Paris', 'Shangri-La Hotel, Paris', 'Stays', 48.86374, 2.29331, null, null, null, false),
  ('Paris', 'Epicure', 'Food', 48.87174, 2.31482, null, 'French', null, false),
  ('Paris', 'Le Cinq', 'Food', 48.86879, 2.3008, null, 'French', null, false),
  ('Paris', 'Les Climats', 'Food', 48.85888, 2.32831, null, 'French', null, true),
  ('Paris', 'L’Oliveto Paris', 'Food', 48.85337, 2.336, null, 'Italian', null, false),
  ('Paris', 'Bistro Caminito', 'Food', 48.86842, 2.34773, null, 'Argentine', null, false),
  ('Paris', 'Ze Kitchen Galerie', 'Food', 48.85502, 2.34121, null, 'French', null, false),
  ('Paris', 'Frenchie wine bar', 'Food', 48.86773, 2.34791, null, 'French', null, false),
  ('Paris', 'Pierre Hermé', 'Food', 48.85147, 2.33283, null, 'Bakery', null, false),
  ('Paris', 'Angelina Paris', 'Food', 48.86516, 2.32807, null, 'Tea room', null, false),
  ('Paris', 'Ladurée Paris Champs Elysées', 'Food', 48.87087, 2.30319, null, 'Cafe', null, false),
  ('Paris', 'Aux Merveilleux de Fred', 'Food', 48.84954, 2.3492, null, 'Dessert shop', null, false),
  ('Paris', 'Happy Nouilles', 'Food', 48.86451, 2.35519, null, 'Ramen', null, false),
  ('Paris', 'EnYaa', 'Food', 48.8658, 2.3372, null, 'Japanese', null, false),
  ('Paris', 'Ippudo', 'Food', 48.86459, 2.34467, null, 'Japanese', null, false),
  ('Paris', 'Fromagerie Laurent Dubois Bastille', 'Food', 48.85482, 2.36193, null, 'Cheese shop', null, false),
  ('Paris', 'Frédéric Simonin', 'Food', 48.88002, 2.29424, null, 'French', null, false),
  ('Paris', 'Au Bistrot d’à Côté', 'Food', 48.83415, 2.3282, null, 'French', null, false),
  ('Paris', 'L’as du Fallafel', 'Food', 48.85742, 2.35906, null, 'Falafel', null, false),
  ('Paris', 'La Cantine du Troquet', 'Food', 48.8477, 2.3233, null, 'French', null, false),
  ('Paris', 'La Crêperie Bretonne', 'Food', 48.842, 2.32539, null, 'Pancake house', null, false),
  ('Paris', 'Eiffel Tower', 'Sights', 48.85838, 2.2941, null, null, null, false),
  ('Paris', 'Treize Bakery Paris', 'Food', 48.849, 2.34, null, null, null, false),
  ('Paris', 'Luxembourg Gardens', 'Sights', 48.847, 2.336, null, null, null, false),
  ('Paris', 'Le Perchoir', 'Drinks', 48.86541, 2.38195, null, 'Cocktail bar', null, false),
  ('Paris', 'Wanderlust', 'Drinks', 48.84017, 2.37055, null, 'Cocktail bar', null, false),
  ('Paris', 'Moonshiner', 'Drinks', 48.854, 2.368, null, 'Cocktail bar', null, false),
  ('Paris', 'Prescription Cocktail Club', 'Drinks', 48.855, 2.33792, null, 'Cocktail bar', null, false),
  ('Paris', 'FLOW Paris', 'Drinks', 48.86327, 2.31486, null, 'Cocktail bar', null, false),
  ('Paris', 'Le Comptoir Général', 'Drinks', 48.87243, 2.3649, null, 'Cocktail bar', null, false),
  ('Paris', 'Glass', 'Drinks', 48.88156, 2.33742, null, 'Cocktail bar', null, false),
  ('Paris', 'Fromagerie Vacroux', 'Food', 48.83344, 2.33085, null, 'Cheese shop', null, false),
  ('Paris', 'Catacombs of Paris', 'Sights', 48.83379, 2.33241, null, null, null, false),
  ('Paris', 'Merci', 'Shops', 48.86073, 2.36694, null, null, null, false),
  ('Paris', 'Île Saint-Louis', 'Sights', 48.85182, 2.35656, null, null, null, false),
  ('Paris', 'Invalides', 'Travel', 48.859, 2.314, null, null, null, false),
  ('Paris', 'Pont Alexandre III', 'Sights', 48.86372, 2.31362, null, null, null, false),
  ('Paris', 'Otium', 'Food', 48.88035, 2.33547, null, 'Smoothie juice bar', null, false),
  ('Paris', 'Sacré-Cœur Basilica', 'Sights', 48.887, 2.343, null, null, null, false),
  ('Paris', 'Candelaria', 'Food', 48.863, 2.36401, null, 'Tapas bar', null, false),
  ('Paris', 'Big Fernand Paris Montorgueil', 'Food', 48.8663, 2.34751, null, 'Burger', null, false),
  ('Paris', 'Blue Elephant', 'Food', 48.85569, 2.37412, null, 'Thai', null, false),
  ('Paris', 'L’avant Comptoir De La Mer', 'Food', 48.85203, 2.33875, null, 'French', null, false),
  ('Paris', 'Rue des Rosiers', 'Sights', 48.85695, 2.36004, null, null, null, false),
  ('Paris', 'Tuileries Garden', 'Sights', 48.863, 2.327, null, null, null, false),
  ('Paris', 'Louvre Museum', 'Sights', 48.861, 2.338, null, null, null, false),
  ('Paris', 'Bastille Market', 'Shops', 48.855, 2.368, null, null, null, false),
  ('Paris', 'Café de l’Homme', 'Food', 48.86222, 2.28753, null, 'French', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Normandy', 'Mont Saint-Michel', 'Sights', 48.636, -1.511, null, null, null, false),
  ('Normandy', 'Omaha Beach', 'Sights', 49.36968, -0.87108, null, null, null, false),
  ('Normandy', 'Monet’s Garden', 'Sights', 49.07531, 1.53391, null, null, null, false),
  ('Normandy', 'Pointe du Hoc', 'Sights', 49.39711, -0.98925, null, null, null, false),
  ('Normandy', 'The Cliffs at Etretat', 'Sights', 49.707, 0.194, null, null, null, false),
  ('Normandy', 'La Falaise d’Amont', 'Sights', 49.714, 0.207, 'Étretat', null, null, false),
  ('Normandy', 'Giverny', 'Sights', 49.07677, 1.52922, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South of France', 'L’insouciant', 'Food', 45.21429, 4.34525, 'Dunières', 'Burger', null, false),
  ('South of France', 'Les Enfants Rouges', 'Drinks', 43.61049, 3.876, 'Montpellier', 'Bar', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Barcelona', 'El Pintor', 'Food', 41.38302, 2.17595, null, 'Mediterranean', null, false),
  ('Barcelona', 'Temple of the Sacred Heart of Jesus', 'Sights', 41.422, 2.119, null, null, null, false),
  ('Barcelona', 'Tapeo', 'Food', 41.38454, 2.18178, null, 'Tapas bar', null, false),
  ('Barcelona', 'Montserrat', 'Sights', 41.596, 1.83, 'Monistrol de Montserrat', null, null, false),
  ('Barcelona', 'Mercat de la Boqueria', 'Food', 41.38186, 2.17184, null, 'Farmers market', null, false),
  ('Barcelona', 'Milk', 'Food', 41.3813, 2.18013, null, 'Breakfast and brunch', null, false),
  ('Barcelona', 'Plaça de Catalunya', 'Sights', 41.38699, 2.17011, null, null, null, false),
  ('Barcelona', 'Paradiso', 'Drinks', 41.38369, 2.18368, null, 'Cocktail bar', null, false),
  ('Barcelona', 'Jardins de Mossèn Cinto Verdaguer', 'Sights', 41.36737, 2.16519, null, null, null, false),
  ('Barcelona', 'Barcelona Botanical Garden', 'Sights', 41.362, 2.157, null, null, null, false),
  ('Barcelona', 'Ciutadella Park', 'Sights', 41.388, 2.186, null, null, null, false),
  ('Barcelona', 'Barceloneta Beach', 'Sights', 41.37797, 2.19151, null, null, null, false),
  ('Barcelona', 'Oaxaca Cuina Mexicana', 'Food', 41.38207, 2.18403, null, 'Mexican', null, false),
  ('Barcelona', 'La Sagrada Familia', 'Sights', 41.40414, 2.17378, null, null, null, false),
  ('Barcelona', 'La Pedrera-Casa Milà', 'Sights', 41.39522, 2.16191, null, null, null, false),
  ('Barcelona', 'Hotel Duquesa de Cardona Barcelona', 'Stays', 41.37982, 2.18055, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Copenhagen', 'Gaia Cocktails', 'Drinks', 55.67873, 12.56753, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Torvehallerne', 'Food', 55.68376, 12.56967, null, null, null, false),
  ('Copenhagen', 'Brace', 'Food', 55.6796, 12.56865, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Freetown Christiania', 'Sights', 55.67317, 12.59679, null, null, null, false),
  ('Copenhagen', 'Lidkoeb', 'Drinks', 55.673, 12.552, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Ruby', 'Drinks', 55.67672, 12.57671, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Tigermom', 'Food', 55.692, 12.567, null, null, null, false),
  ('Copenhagen', 'Copenhagen Zoo', 'Sights', 55.67239, 12.52116, 'Frederiksberg', null, null, false),
  ('Copenhagen', 'Geranium', 'Food', 55.70374, 12.57219, null, 'Fine dining', null, false),
  ('Copenhagen', 'Høst', 'Food', 55.68328, 12.56621, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Empire Cinema', 'Sights', 55.692, 12.556, null, null, null, false),
  ('Copenhagen', 'The Union Kitchen', 'Food', 55.68125, 12.58913, null, 'Meatballs', null, false),
  ('Copenhagen', 'Mother', 'Food', 55.66839, 12.55781, null, 'Pizza', null, false),
  ('Copenhagen', 'The Little Mermaid', 'Sights', 55.69345, 12.59862, null, null, null, false),
  ('Copenhagen', 'Cofoco', 'Food', 55.67172, 12.55851, null, 'Scandinavian', null, false),
  ('Copenhagen', 'Nyhavn', 'Sights', 55.68, 12.59101, null, null, null, false),
  ('Copenhagen', 'Tivoli Gardens', 'Sights', 55.6737, 12.56817, null, null, null, false),
  ('Copenhagen', 'Nørrebro', 'Sights', 55.69416, 12.54831, null, null, null, false),
  ('Copenhagen', 'Bæst', 'Food', 55.69235, 12.55621, null, 'Italian', null, false),
  ('Copenhagen', 'Copenhagen Admiral Hotel', 'Stays', 55.68196, 12.59369, null, null, null, false),
  ('Copenhagen', 'Chao Viet Kitchen', 'Food', 55.677, 12.571, null, null, null, false),
  ('Copenhagen', 'First Hotel Mayfair', 'Stays', 55.67286, 12.56103, null, null, null, false),
  ('Copenhagen', 'Copenhagen', 'Sights', 55.6761, 12.5683, null, null, null, false),
  ('Copenhagen', 'Warpigs Brewpub', 'Food', 55.66846, 12.55991, null, 'Barbecue', null, false),
  ('Copenhagen', 'Arkadevej Terminal 3', 'Travel', 55.629, 12.648, 'Kastrup', null, null, false),
  ('Copenhagen', 'Kongens Nytorv', 'Sights', 55.67942, 12.58514, null, null, null, false),
  ('Copenhagen', 'Skindbuksen', 'Food', 55.67977, 12.58449, null, 'Scandinavian', null, false),
  ('Copenhagen', 'NOHO', 'Drinks', 55.66766, 12.55797, null, 'Cocktail bar', null, false),
  ('Copenhagen', 'Cafe Nemoland', 'Food', 55.67281, 12.60031, null, null, null, false),
  ('Copenhagen', 'Wakeup Copenhagen', 'Stays', 55.68299, 12.58421, null, null, null, false),
  ('Copenhagen', 'Copenhagen Central Station', 'Travel', 55.673, 12.565, null, null, null, false),
  ('Copenhagen', 'Lagkagehuset', 'Food', 55.67256, 12.59144, null, 'Bakery', null, false),
  ('Copenhagen', 'Den Grå Hal', 'Sights', 55.67468, 12.60053, null, null, null, false),
  ('Copenhagen', 'Loppen', 'Sights', 55.67407, 12.59743, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Odense', 'Bluefin Odense', 'Food', 55.39493, 10.38551, null, 'Sushi', null, false),
  ('Odense', 'GOMA', 'Food', 55.39816, 10.37982, null, 'Japanese', 'Best food in Odense', false),
  ('Odense', 'H. C. Andersens House', 'Sights', 55.39862, 10.3907, null, null, null, false),
  ('Odense', 'Restaurant Klosterkroen', 'Food', 55.39638, 10.38659, null, 'Danish', null, false),
  ('Odense', 'Olivia Brasserie - Restaurant Odense', 'Food', 55.39576, 10.38341, null, 'French', null, false),
  ('Odense', 'Kok & Vin', 'Food', 55.39677, 10.38438, null, 'French', null, false),
  ('Odense', 'Burger Anarchy', 'Food', 55.39783, 10.38856, null, null, null, false),
  ('Odense', 'Old Irish Pub', 'Drinks', 55.39549, 10.38361, null, 'Pub', null, false),
  ('Odense', 'Marcantonio Trattoria - Pizzeria', 'Food', 55.39565, 10.38334, null, 'Italian', null, false),
  ('Odense', 'Odense Train Station', 'Travel', 55.40164, 10.38625, null, null, null, false),
  ('Odense', 'Café Skt Gertruds', 'Food', 55.39648, 10.38588, null, 'Regional', null, false),
  ('Odense', 'First Hotel Grand', 'Stays', 55.39728, 10.38502, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dublin', 'O’Sheas Restaurant', 'Food', 53.34525, -6.26175, null, 'Irish', null, false),
  ('Dublin', 'The Shelbourne, Autograph Collection', 'Stays', 53.33895, -6.25612, null, null, null, false),
  ('Dublin', 'Quays', 'Drinks', 53.34563, -6.26311, null, 'Irish pub', null, false),
  ('Dublin', 'Leo Burdock Christchurch', 'Food', 53.34299, -6.26997, null, 'Fish and chips', null, false),
  ('Dublin', 'John Kavanagh The Gravediggers', 'Drinks', 53.36959, -6.27202, null, 'Irish pub', 'Best pint of Guinness', false),
  ('Dublin', 'Darkey Kelly’s', 'Drinks', 53.34397, -6.26996, null, 'Irish pub', null, false),
  ('Dublin', 'The Black Forge Inn', 'Food', 53.32413, -6.32653, null, 'Gastropub', null, false),
  ('Dublin', 'The West End', 'Food', 53.3446, -6.26911, null, 'Cafe', 'Coffee', false),
  ('Dublin', 'Buskers on the Ball', 'Drinks', 53.34585, -6.26035, null, 'Sports bar', 'Pool', false),
  ('Dublin', 'Laughter Lounge', 'Sights', 53.34792, -6.25797, null, null, null, false),
  ('Dublin', 'The Camden', 'Drinks', 53.33606, -6.26555, null, 'Sports bar', null, false),
  ('Dublin', 'The Brazen Head', 'Drinks', 53.34491, -6.27627, null, 'Irish pub', null, false),
  ('Dublin', 'The Westin Dublin', 'Stays', 53.34568, -6.2589, null, null, null, false),
  ('Dublin', 'Phoenix Park Bikes', 'Sights', 53.34844, -6.29715, null, null, null, false),
  ('Dublin', 'Phoenix Park', 'Sights', 53.35588, -6.32982, null, null, null, false),
  ('Dublin', 'The Vintage Kitchen', 'Food', 53.34688, -6.2557, null, null, null, false),
  ('Dublin', 'The Old Spot', 'Food', 53.33731, -6.23319, null, 'Gastropub', null, false),
  ('Dublin', 'The Fumbally', 'Food', 53.33698, -6.27299, null, 'Cafe', null, false),
  ('Dublin', 'Bunsen Temple Bar', 'Food', 53.34556, -6.26435, null, 'Burger', null, false),
  ('Dublin', 'The Winding Stair', 'Food', 53.3466, -6.26357, null, 'Irish', null, false),
  ('Dublin', 'Chapter One Restaurant', 'Food', 53.35437, -6.26388, null, 'Irish', null, false),
  ('Dublin', 'Brother Hubbard (North)', 'Food', 53.347, -6.268, null, 'Coffee shop', null, false),
  ('Dublin', 'Jameson Distillery Bow St.', 'Sights', 53.348, -6.277, null, null, null, false),
  ('Dublin', 'Guinness Storehouse', 'Sights', 53.34182, -6.28643, null, null, null, false),
  ('Dublin', 'Barnacles Hostel Dublin', 'Stays', 53.34509, -6.26436, null, null, null, false),
  ('Dublin', 'The Hairy Lemon', 'Drinks', 53.34123, -6.26384, null, 'Irish pub', null, false),
  ('Dublin', 'Trinity Bar & Venue', 'Drinks', 53.34428, -6.26357, null, 'Sports bar', null, false),
  ('Dublin', 'The Temple Bar', 'Drinks', 53.34508, -6.26413, null, 'Pub', null, false),
  ('Dublin', 'Gallaghers Boxty House', 'Food', 53.3457, -6.26218, null, 'Irish', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Galway and Clare', 'Tig Coili', 'Drinks', 53.27233, -9.05357, 'Galway', 'Irish pub', null, false),
  ('Galway and Clare', 'The Quays Bar and Restaurant', 'Drinks', 53.27106, -9.05404, 'Galway', 'Pub', null, false),
  ('Galway and Clare', 'Cliffs of Moher', 'Sights', 52.972, -9.431, 'Ennis', null, null, false),
  ('Galway and Clare', 'Burren National Park', 'Sights', 52.94489, -9.06276, 'Ennis', null, null, false),
  ('Galway and Clare', 'Hazel Mountain Chocolate', 'Food', 53.12632, -9.0481, null, 'Chocolatier', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Cork', 'Koto', 'Food', 51.89878, -8.4737, null, 'Asian fusion', null, false),
  ('Cork', 'The Oliver Plunkett', 'Drinks', 51.89823, -8.46963, null, 'Irish pub', null, false),
  ('Cork', 'Mutton Lane Inn', 'Drinks', 51.89816, -8.47399, null, 'Irish pub', null, false),
  ('Cork', 'The Crane Lane Theatre', 'Sights', 51.89778, -8.46959, null, null, null, false),
  ('Cork', 'The English Market', 'Food', 51.898, -8.475, null, 'Farmers market', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('England', 'London', 'Towns', 51.507, -0.128, null, null, null, false),
  ('England', 'Harwich', 'Towns', 51.935, 1.26, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Amsterdam', 'Amsterdam', 'Towns', 52.37, 4.895, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Paros', 'Barbarossa Restaurant', 'Food', 37.1252, 25.23744, null, 'Seafood', 'Expensive/touristy and not the best food but still good. Go for the environment', false),
  ('Paros', 'Kafeneion i Palia Agora', 'Food', 37.124, 25.239, 'Ampelas', null, 'Best cheap authentic food', false),
  ('Paros', 'Pita Frank', 'Food', 37.12413, 25.23737, null, 'Barbecue', 'Best gyro', false),
  ('Paros', 'Barbarossa Bar', 'Food', 37.12508, 25.23789, null, 'Greek', null, false),
  ('Paros', 'Sousouro', 'Food', 37.12436, 25.23845, null, 'Breakfast', null, false),
  ('Paros', 'Matzourana', 'Food', 37.118, 25.243, 'Naousa', 'Greek', null, false),
  ('Paros', 'Moraitis Winery', 'Drinks', 37.123, 25.244, null, 'Winery', null, false),
  ('Paros', 'Kokou Horse Riding Center', 'Sights', 37.11, 25.248, 'Ampelas', null, null, false),
  ('Paros', 'Paros Horse Riding Center - Thanasis Farm', 'Sights', 37.105, 25.25, null, null, null, false),
  ('Paros', 'Byzantino', 'Food', 37.05144, 25.23883, null, null, null, false),
  ('Paros', 'Sommaripa Consolato Paros', 'Drinks', 37.1248, 25.23777, null, 'Cocktail bar', 'Bar', false),
  ('Paros', 'Agosta', 'Drinks', 37.125, 25.23823, null, 'Bar', null, false),
  ('Paros', 'Linardo', 'Drinks', 37.12511, 25.23821, null, 'Bar', 'Club', false),
  ('Paros', 'Captain Pipinos Seafood Taverna', 'Food', 36.974, 25.028, 'Antiparos', null, null, false),
  ('Paros', 'Ouzeri Halaris', 'Food', 37.03, 25.254, 'Piso Livadi', null, null, false),
  ('Paros', 'The Little Green Rocket', 'Food', 37.08729, 25.15437, null, null, null, false),
  ('Paros', 'Cuore Rosso', 'Food', 37.08441, 25.14849, null, 'Pizza', null, false),
  ('Paros', 'Siparos Seaside Restaurant', 'Food', 37.12632, 25.26654, 'Naousa', null, null, false),
  ('Paros', 'Achinos', 'Food', 37.125, 25.237, 'Ampelas', null, null, false),
  ('Paros', 'Shosho Paros', 'Food', 37.124, 25.239, null, 'Greek', null, false),
  ('Paros', 'Tsachpinis-Ouzeri ton Nautikon', 'Food', 37.12476, 25.23776, null, 'Greek', null, false),
  ('Paros', 'Golden Beach Paros', 'Sights', 37.01055, 25.24041, null, null, null, false),
  ('Paros', 'Punda Coast', 'Sights', 37.028, 25.252, 'Dryos', null, null, false),
  ('Paros', 'Kalogeros beach', 'Sights', 37.0478, 25.26978, null, null, null, false),
  ('Paros', 'Santa Maria', 'Sights', 37.132, 25.277, null, null, null, false),
  ('Paros', 'Monastiri beach', 'Sights', 37.146, 25.224, null, null, null, false),
  ('Paros', 'Agioi Anargyroi Beach', 'Sights', 37.125, 25.247, 'Ampelas', null, null, false),
  ('Paros', 'Klarinos Tavern', 'Food', 37.05645, 25.20653, null, null, null, false),
  ('Paros', 'Kolympethres Beach', 'Sights', 37.129, 25.214, null, null, null, false),
  ('Paros', 'Faragas', 'Drinks', 36.98671, 25.15512, null, 'Bar', null, false),
  ('Paros', 'Manos Hotel', 'Stays', 37.12079, 25.23328, null, null, null, false),
  ('Paros', 'Ride Moto Rental', 'Travel', 37.12418, 25.24191, null, null, null, false),
  ('Paros', 'Ochre Dream Boutique Studios', 'Stays', 37.122, 25.23, 'Naousa', null, null, false),
  ('Paros', 'Paros Airport', 'Travel', 37.02197, 25.11527, null, null, null, false),
  ('Paros', 'Fotilia Hotel', 'Stays', 37.12527, 25.2413, null, null, null, false),
  ('Paros', 'Paros Ferry', 'Travel', 37.08718, 25.14936, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Lefkada', 'Lefkada', 'Sights', 38.707, 20.641, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Sicily', 'Ristorante Profumi di Cous Cous', 'Food', 38.17507, 12.73551, 'San Vito Lo Capo', 'Italian', null, false),
  ('Sicily', 'Stair of the Turks', 'Sights', 37.29, 13.473, null, null, null, false),
  ('Sicily', 'Ristorante Antichi Sapori', 'Food', 38.01647, 12.50355, 'Trapani', 'Italian', 'Cous cous', false),
  ('Sicily', 'Il Dolce Angolo di Michele Mineo', 'Food', 38.01857, 12.51531, 'Trapani', 'Bakery', null, false),
  ('Sicily', 'Spiaggia di San Giuliano', 'Sights', 38.03621, 12.53603, 'Erice', null, null, false),
  ('Sicily', 'Gelateria Liparoti', 'Food', 38.01733, 12.50128, 'Trapani', 'Gelato shop', null, false),
  ('Sicily', 'Daiquiri', 'Drinks', 37.851, 15.28378, 'Taormina', 'Cocktail bar', null, false),
  ('Sicily', 'Morgana Lounge Bar', 'Drinks', 37.85224, 15.28662, 'Taormina', 'Cocktail bar', null, false),
  ('Sicily', 'Hotel Ariston', 'Stays', 37.85143, 15.29346, 'Taormina', null, null, false),
  ('Sicily', 'Pizzeria Villa Zuccaro', 'Food', 37.852, 15.282, 'Taormina', 'Italian', null, false),
  ('Sicily', 'Ristorante Pizzeria Tiramisù Taormina', 'Food', 37.826, 15.269, 'Taormina', null, null, false),
  ('Sicily', 'Milazzo Train Station', 'Travel', 38.197, 15.258, 'Milazzo', null, null, false),
  ('Sicily', 'Milazzo', 'Sights', 38.21894, 15.2442, null, null, null, false),
  ('Sicily', 'Faraglione Bar', 'Drinks', 38.41461, 14.96009, 'Lipari', null, null, false),
  ('Sicily', 'Vulcano view point', 'Sights', 38.406, 14.961, 'Lipari', null, null, false),
  ('Sicily', 'Monte Saraceno', 'Sights', 38.389, 14.961, 'Lipari', null, null, false),
  ('Sicily', 'Beach Punta dell’Asino', 'Sights', 38.37, 14.998, 'Lipari', null, null, false),
  ('Sicily', 'Capo Passero', 'Sights', 36.673, 15.11, 'Portopalo di Capo Passero', null, null, false),
  ('Sicily', 'Marzamemi', 'Sights', 36.74189, 15.11816, 'Pachino', null, null, false),
  ('Sicily', 'Cefalù', 'Sights', 38.03493, 14.02141, null, null, null, false),
  ('Sicily', 'Trapani', 'Sights', 38.01714, 12.53562, null, null, null, false),
  ('Sicily', 'Sciacca', 'Sights', 37.50886, 13.07785, null, null, null, false),
  ('Sicily', 'Mazara del Vallo', 'Sights', 37.65523, 12.58994, null, null, null, false),
  ('Sicily', 'Valley of the Temples', 'Sights', 37.292, 13.594, 'Agrigento', null, null, false),
  ('Sicily', 'Agrigento', 'Sights', 37.30933, 13.58575, null, null, null, false),
  ('Sicily', 'Mt Etna', 'Sights', 37.752, 14.995, 'Bronte', null, null, false),
  ('Sicily', 'Mercato del Capo', 'Shops', 38.11885, 13.35397, 'Palermo', null, null, false),
  ('Sicily', 'Trattoria la Casalinga', 'Food', 38.22368, 15.24221, 'Milazzo', null, null, false),
  ('Sicily', 'Messina Centrale', 'Travel', 38.18513, 15.56093, 'Messina', null, null, false),
  ('Sicily', 'San Vito Lo Capo', 'Sights', 38.1761, 12.7339, null, null, null, false),
  ('Sicily', 'Therasia Resort', 'Stays', 38.43033, 14.95655, 'Lipari', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Naples', 'Apollosa', 'Sights', 41.09294, 14.69881, null, null, null, false),
  ('Naples', 'Benevento', 'Sights', 41.12995, 14.78296, null, null, null, false),
  ('Naples', 'Officina del Mare', 'Food', 40.82829, 14.24841, null, 'Seafood', null, false),
  ('Naples', 'Piazza Garibaldi', 'Sights', 40.85149, 14.27232, null, null, null, false),
  ('Naples', 'Sansevero Chapel Museum', 'Sights', 40.849, 14.255, null, null, null, false),
  ('Naples', 'Castel Nuovo', 'Sights', 40.83848, 14.2527, null, null, null, false),
  ('Naples', 'Piazza del Plebiscito', 'Sights', 40.8361, 14.24909, null, null, null, false),
  ('Naples', 'Quartieri Spagnoli', 'Sights', 40.84191, 14.2469, null, null, null, false),
  ('Naples', 'L’Antica Pizzeria da Michele', 'Food', 40.84976, 14.26334, null, 'Italian', null, false),
  ('Naples', 'Renaissance Naples Hotel Mediterraneo', 'Stays', 40.841, 14.251, null, null, null, false),
  ('Naples', 'Pizzeria Brandi', 'Food', 40.83671, 14.24683, null, 'Italian', null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florence', 'Florence', 'Towns', 43.77, 11.256, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Venice', 'Venice', 'Towns', 45.441, 12.316, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Trieste', 'Trieste', 'Towns', 45.65, 13.777, null, null, null, false),
  ('Trieste', 'Gorizia', 'Towns', 45.94, 13.62, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Slovenia', 'Nova Gorica', 'Towns', 45.955, 13.649, null, null, null, false),
  ('Slovenia', 'Ljubljana', 'Towns', 46.057, 14.506, null, null, null, false),
  ('Slovenia', 'Lake Bled', 'Towns', 46.364, 14.094, null, null, null, false),
  ('Slovenia', 'Vipava', 'Towns', 45.838, 13.986, null, null, null, false),
  ('Slovenia', 'Piran', 'Towns', 45.528, 13.568, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Istria', 'Opatija', 'Towns', 45.338, 14.305, null, null, null, false),
  ('Istria', 'Pula', 'Towns', 44.867, 13.85, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Boston', 'Norwell', 'Work', 42.16205, -70.79294, null, null, null, false),
  ('Boston', 'Avedis Zildjian Co Inc', 'Work', 42.16182, -70.8865, 'Norwell', null, null, false),
  ('Boston', 'Universal Robots', 'Work', 42.34665, -71.04947, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Massachusetts', 'Electropolishing Systems Inc', 'Work', 41.961, -70.697, 'Plymouth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Hampshire', 'Laconia', 'Work', 43.52785, -71.46997, null, null, null, false),
  ('New Hampshire', 'Smith’s Tubular Systems', 'Work', 43.544, -71.491, 'Laconia', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Wisconsin', 'Kenosha', 'Work', 42.58478, -87.82104, null, null, null, false),
  ('Wisconsin', 'Snap-On Tools', 'Work', 42.55739, -87.84341, 'Kenosha', null, null, false),
  ('Wisconsin', 'Milwaukee', 'Work', 43.03909, -87.90617, null, null, null, false),
  ('Wisconsin', 'Fond du Lac', 'Work', 43.77302, -88.44722, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Iowa', 'Cedar Rapids', 'Work', 41.97839, -91.66611, null, null, null, false),
  ('Iowa', 'Rockwell Collins', 'Work', 42.032, -91.639, 'Cedar Rapids', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Los Angeles', 'Los Angeles', 'Work', 34.0521, -118.24381, null, null, null, false),
  ('Los Angeles', 'SpaceX', 'Work', 33.92073, -118.32809, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Diego', 'San Diego', 'Work', 32.71579, -117.16119, null, null, null, false),
  ('San Diego', 'Marine Corps Base Camp Pendleton', 'Work', 33.23, -117.381, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('San Francisco', 'San Francisco', 'Work', 37.77491, -122.41893, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Utah', 'Salt Lake City', 'Work', 40.76085, -111.89106, null, null, null, false),
  ('Utah', 'Merit Medical Systems Inc', 'Work', 40.57158, -111.93595, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Missouri', 'St. Louis', 'Work', 38.62677, -90.1991, null, null, null, false),
  ('Missouri', 'Metal Container Corporation', 'Work', 38.598, -90.209, 'St. Louis', null, null, false),
  ('Missouri', 'HTE Technologies', 'Work', 38.69615, -90.43915, 'St. Louis', null, null, false),
  ('Missouri', 'Joplin', 'Work', 37.084, -94.51282, null, null, null, false),
  ('Missouri', 'Kansas City', 'Work', 39.10005, -94.579, null, null, null, false),
  ('Missouri', 'Dwyer Instruments Inc', 'Work', 38.88856, -94.54256, 'Kansas City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Kansas', 'Wichita', 'Work', 37.68692, -97.32913, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Dallas', 'Fort Worth', 'Work', 32.75509, -97.33083, null, null, null, false),
  ('Dallas', 'Inspirus', 'Work', 32.75967, -97.34884, 'Fort Worth', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Oregon', 'Portland', 'Work', 45.52321, -122.67592, null, null, null, false),
  ('Oregon', 'Audix Corporation', 'Work', 45.31, -122.774, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Chicago', 'Chicago', 'Work', 41.87803, -87.63002, null, null, null, false),
  ('Chicago', 'McCormick Place', 'Work', 41.851, -87.617, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Las Vegas', 'Las Vegas', 'Work', 36.17, -115.13979, null, null, null, false),
  ('Las Vegas', 'Las Vegas Convention Center', 'Work', 36.129, -115.149, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Detroit', 'Detroit', 'Work', 42.33086, -83.0457, null, null, null, false),
  ('Detroit', 'Rochester Hills', 'Work', 42.6578, -83.15022, null, null, null, false),
  ('Detroit', 'FANUC America Corporation', 'Work', 42.64922, -83.2097, 'Rochester Hills', null, null, false),
  ('Detroit', 'Punchcraft Machining & Tooling', 'Work', 42.516, -83.067, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Michigan', 'Traverse City', 'Work', 44.76283, -85.62137, null, null, null, false),
  ('Michigan', 'Skilled Manufacturing Inc.', 'Work', 44.739, -85.624, 'Traverse City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Kentucky', 'Louisville', 'Work', 38.25294, -85.75811, null, null, null, false),
  ('Kentucky', 'Top Worx Inc', 'Work', 38.157, -85.703, 'Louisville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Ohio', 'Hicksville', 'Work', 41.29285, -84.76196, null, null, null, false),
  ('Ohio', 'APT Manufacturing Solutions', 'Work', 41.30767, -84.7657, 'Hicksville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('South Carolina', 'Beaufort', 'Work', 32.43179, -80.67013, null, null, null, false),
  ('South Carolina', 'Marine Corps Air Station Beaufort (Merritt Field)', 'Work', 32.476, -80.715, 'Beaufort', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Florida Panhandle', 'Panama City Beach', 'Work', 30.17705, -85.80515, null, null, null, false),
  ('Florida Panhandle', 'Tyndall Air Force Base', 'Work', 30.08, -85.608, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alabama', 'Huntsville', 'Work', 34.72995, -86.58598, null, null, null, false),
  ('Alabama', 'Redstone Arsenal', 'Work', 34.69463, -86.65106, 'Huntsville', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Pittsburgh', 'Pittsburgh', 'Work', 40.44101, -79.99595, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('West Virginia', 'Williamstown', 'Work', 39.40118, -81.44845, null, null, null, false),
  ('West Virginia', 'Army National Guard', 'Work', 39.35223, -81.44367, 'Williamstown', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New York City', 'East Farmingdale', 'Work', 40.729, -73.417, null, null, null, false),
  ('New York City', 'Precipart', 'Work', 40.75934, -73.4034, 'East Farmingdale', null, null, false),
  ('New York City', 'Universal Robots USA, Inc.', 'Work', 40.73029, -73.60378, 'Garden City', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('New Mexico', 'Clovis', 'Work', 34.40513, -103.2048, null, null, null, false),
  ('New Mexico', 'Cannon Air Force Base', 'Work', 34.39, -103.318, 'Clovis', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Minnesota', 'Elk River', 'Work', 45.338, -93.569, null, null, null, false),
  ('Minnesota', 'Metal Craft Machine & Engineering, Inc.', 'Work', 45.30506, -93.61692, 'Elk River', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Atlanta', 'Atlanta', 'Work', 33.749, -84.38798, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Nashville', 'Hirebotics', 'Work', 36.08577, -86.749, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Fort Collins', 'Vectis Automation LLC', 'Work', 40.43487, -104.9857, 'Loveland', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Alaska', 'Anchorage', 'Work', 61.21792, -149.90005, null, null, null, false),
  ('Alaska', 'Elmendorf Air Force Base', 'Work', 61.254, -149.811, 'Anchorage', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Querétaro', 'Universal Robots', 'Work', 20.58017, -100.36282, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Costa Rica', 'San José', 'Work', 9.92807, -84.09072, null, null, null, false),
  ('Costa Rica', 'Phillips', 'Work', 9.98656, -84.27953, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Puerto Rico', 'Aguadilla', 'Work', 18.464, -67.126, null, null, null, false),
  ('Puerto Rico', 'Lufthansa Technik Puerto Rico', 'Work', 18.50013, -67.12689, 'Aguadilla', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Odense', 'Universal Robots A/S', 'Work', 55.359, 10.477, 'Over Holluf', null, null, false),
  ('Odense', 'Universal Robots', 'Work', 55.341, 10.385, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Milan', 'Milan', 'Work', 45.46421, 9.18968, null, null, null, false),
  ('Milan', 'Limbiate', 'Work', 45.6, 9.125, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Piedmont', 'Piedmont', 'Work', 45.052, 7.515, null, null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Veneto', 'Romano d’Ezzelino', 'Work', 45.79601, 11.75794, null, null, null, false),
  ('Veneto', 'Dynamec S.R.L.', 'Work', 45.779, 11.777, 'Romano d’Ezzelino', null, null, false);

insert into place (area, name, kind, latitude, longitude, town, cuisine, note, closed) values
  ('Singapore', 'Singapore', 'Work', 1.35208, 103.81984, null, null, null, false);

insert into neighborhood (area, name, latitude, longitude) values
  ('Providence', 'Federal Hill', 41.8215, -71.4262),
  ('Providence', 'Downtown', 41.8242, -71.4125),
  ('Providence', 'West End', 41.8135, -71.43),
  ('Providence', 'College Hill', 41.829, -71.4025),
  ('Providence', 'Fox Point', 41.8205, -71.3965),
  ('Providence', 'Wayland', 41.8305, -71.388),
  ('Providence', 'Jewelry District', 41.8175, -71.4085),
  ('Providence', 'Olneyville', 41.8169, -71.4433),
  ('Providence', 'Smith Hill', 41.8335, -71.4215),
  ('Providence', 'Mount Pleasant', 41.837, -71.45),
  ('Providence', 'Elmwood', 41.801, -71.424),
  ('Providence', 'Hope', 41.848, -71.398),
  ('Providence', 'Silver Lake', 41.808, -71.456),
  ('Paris', 'Le Marais', 48.8594, 2.36),
  ('Paris', 'Montmartre', 48.8875, 2.34),
  ('Paris', 'Pigalle', 48.8815, 2.335),
  ('Paris', 'Latin Quarter', 48.8486, 2.346),
  ('Paris', 'Saint-Germain-des-Prés', 48.8544, 2.3337),
  ('Paris', 'Bastille', 48.8533, 2.372),
  ('Paris', 'Oberkampf', 48.8645, 2.377),
  ('Paris', 'Canal Saint-Martin', 48.8725, 2.3655),
  ('Paris', 'Belleville', 48.8717, 2.3851),
  ('Paris', 'Montparnasse', 48.842, 2.324),
  ('Paris', 'Sentier', 48.8682, 2.3486),
  ('Paris', 'Opéra', 48.8715, 2.332),
  ('Paris', 'Champs-Élysées', 48.87, 2.306),
  ('Paris', 'Trocadéro', 48.863, 2.287),
  ('Paris', 'Invalides', 48.857, 2.313),
  ('Paris', 'Eiffel Tower', 48.8565, 2.2975),
  ('Paris', 'Les Halles', 48.8624, 2.3453),
  ('Paris', 'Louvre', 48.862, 2.336),
  ('Paris', 'Batignolles', 48.8864, 2.3215),
  ('Paris', 'Ternes', 48.879, 2.293),
  ('Paris', 'Ménilmontant', 48.868, 2.39),
  ('Paris', 'Denfert-Rochereau', 48.833, 2.331),
  ('Paris', 'Bercy', 48.8375, 2.38),
  ('Paris', 'Passy', 48.8575, 2.281);

insert into landmark_street (area, name) values
  ('Providence', 'Atwells Avenue'),
  ('Providence', 'Benefit Street'),
  ('Providence', 'Thayer Street'),
  ('Providence', 'Wickenden Street'),
  ('Paris', 'Avenue des Champs-Élysées'),
  ('Paris', 'Boulevard Saint-Germain'),
  ('Paris', 'Rue de Rivoli'),
  ('Paris', 'Rue des Martyrs'),
  ('Paris', 'Rue Mouffetard');
