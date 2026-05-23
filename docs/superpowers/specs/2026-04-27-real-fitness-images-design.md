# Real Fitness Images Design

## Goal

Replace abstract equipment and exercise visuals with local real-image assets sourced from Wikimedia Commons or Wikipedia-compatible pages, while keeping the existing SVG diagrams as a fallback.

## Scope

- Replace equipment card visuals in the equipment area.
- Replace exercise visuals shown after clicking a muscle in the teaching drawer.
- Keep the interactive body-map SVG unchanged because it controls click targets.
- Keep the existing generated SVG diagrams available for failed or missing image loads.

## Approach

Images will live under `assets/images/equipment/` and `assets/images/exercises/`. `app.js` will use the existing `visualSources` metadata to render local `<img>` elements with source credits. If an image cannot load, the figure receives an error state and displays the existing fallback SVG.

## UX

The layout, card sizing, captions, filters, drawer behavior, and muscle interactions remain unchanged. Users see concrete real equipment and exercise photos first, with a compact credit strip over each image.

## Verification

- A Node verification script checks that visual metadata maps to local assets and that each referenced image exists.
- The page is opened locally to verify equipment cards and drawer exercise cards display images.
- Existing fallback SVGs remain in the output for image failure safety.
