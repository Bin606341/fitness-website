# Anatomy V5 Refinement Design

## Goal

Improve the interactive anatomy map so it more closely follows the provided reference image, especially the shoulder caps, arm segmentation, chest/abdominal layering, back muscles, glutes, hamstrings, and calves.

## Approach

The anatomy map stays inline SVG to preserve static loading and existing click behavior. Version `5` separates visible muscle drawing from interaction:

- `.muscle-shape` paths render the visible muscle anatomy.
- `.muscle-zone[data-muscle]` paths sit above as transparent, larger click targets.
- JS hover/selection syncs each `data-muscle` zone with matching visible shapes.

This avoids the previous conflict where click targets also had to be the visible muscle shapes.

## Verification

Static verification requires anatomy version `5`, a visible muscle-shape layer, and the existing 12 required muscle ids. Browser verification confirms all 12 muscle zones still open their training drawer.
