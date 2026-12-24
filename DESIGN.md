---
version: alpha
name: One light
description: The design system of chrissavoia.com, where a single light passes through everything Chris has worked on.
omitted:
  - section: rounded
    reason: Photographs and scenes run to the edge or keep square corners, like a print or a sheet of steel.
colors:
  primary: "#0A1822"
  ink-soft: "#40596A"
  mist: "#DDE9F0"
  steel: "#A9BBC7"
  night: "#071019"
  night-text: "#EAF3F8"
  night-soft: "#9FB6C5"
  beam: "#8FD2FF"
  beam-deep: "#0A5788"
typography:
  display:
    fontFamily: Mona Sans
    fontSize: 7.5rem
    fontWeight: 560
    lineHeight: 0.92
    letterSpacing: -0.035em
  headline:
    fontFamily: Mona Sans
    fontSize: 4.75rem
    fontWeight: 520
    lineHeight: 1
    letterSpacing: -0.035em
  headline-phone:
    fontFamily: Mona Sans
    fontSize: 2.375rem
    fontWeight: 520
    lineHeight: 1.04
    letterSpacing: -0.03em
  lead:
    fontFamily: Mona Sans
    fontSize: 1.375rem
    fontWeight: 420
    lineHeight: 1.4
    letterSpacing: -0.01em
  body:
    fontFamily: Mona Sans
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: Mona Sans
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
spacing:
  close: 0.5rem
  near: 1rem
  apart: 2rem
  far: 4rem
  scene: 8rem
motion:
  answer:
    duration: 160ms
    delay: 0ms
    timingFunction: ease-out
  develop:
    duration: 900ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
components:
  page:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.primary}"
    typography: "{typography.body}"
  page-soft:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink-soft}"
  page-link:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.beam-deep}"
  scene:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-text}"
    typography: "{typography.body}"
  scene-soft:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-soft}"
  scene-link:
    backgroundColor: "{colors.night}"
    textColor: "{colors.beam}"
  plate:
    backgroundColor: "{colors.steel}"
    textColor: "{colors.primary}"
    typography: "{typography.display}"
---

# One light

## Overview

Chris has marked and welded steel with lasers, and works with robots and the tools on the end of them.
Light runs through all of it, so the site has one light, and each scene is a different thing that light
can do: etch a nameplate, light a burner under a pan, or close a weld.

It should feel like a good instrument: exact, calm and made of real materials. A visitor touches the
light in every scene and the scene answers the way the real thing would.

## Colors

One blue, taken from near white to near black, so every section belongs to the next.

- **Primary (#0A1822):** ink, for words on light ground and for marks cut into steel.
- **Mist (#DDE9F0):** the ground in daylight, where people and their work are shown.
- **Night (#071019):** the ground of a scene, dark because light needs somewhere to show.
- **Beam (#8FD2FF):** the light itself, and anything on night that can be pressed.
- **Beam deep (#0A5788):** the same role on mist.
- **Steel (#A9BBC7):** metal only, never a panel or a border.

Topics do not get colors of their own. Every other color is real: a photograph, a hot weld, or the
oxide film on heated stainless, whose rainbow is listed in `@shared/light/temper.ts`.

## Typography

Mona Sans throughout. Titles use its widest cut, which reads like a maker's plate. Everything else
uses the normal width. Two weights do the work, and size does the rest.
The name on the steel is drawn, not typeset.

## Layout

Design the phone first. A scene fills the screen and its words sit under it or beside it, never over
the part that moves. Text keeps to a readable measure of about 36rem. Give photographs of people the
most room on the page.

## Elevation & Depth

Nothing floats. There are no cards, shadows or outlines. Depth comes from light falling off.

## Motion & Micro-interaction

Light moves and layout doesn't. A scene follows the finger at once, runs only while it is on screen,
and shows a finished still picture to anyone who asks for reduced motion. Scrolling is never taken over.

## Voice & Content Strategy

First person, short and plain, the way Chris talks to a colleague. Sentence case everywhere. Say what a
person does and how they got there. Never state a fact that Chris or the person hasn't given.
Numbers on a scene are measured from that scene.
Never write one-word sentences or a row of fragments, such as three nouns with a period after each.
When a picture already says it, leave the words out.

## Components

- **Plate:** `@shared/steel/view.ts` cuts a page's title into steel.
- **Wordmark:** `@shared/steel/wordmark.ts` holds the drawn letters of the nameplate. Draw a new letter
  there instead of reaching for a font.
- **Studio:** `@shared/machine/studio.ts` lights every 3D scene with the same softboxes.
- **Parts:** `@shared/machine/parts.ts` and `@shared/machine/materials.ts` build machines from turned,
  milled and bolted parts.
- **Stage:** `@shared/light/stage.ts` sizes a scene's canvas and rests it off screen.

## Do's and Don'ts

- Do get the physics right. People who do this for a living will look.
- Do show photographs whole, with the photographer's name.
- Don't invent a robot. Use the maker's own geometry and move it with its real joints.
- Don't copy a tool maker's model or logo. Build an original tool from real proportions.
- Don't add a second accent color, a gradient behind text or a decorative icon.
- Don't add an effect that says nothing about its topic.
