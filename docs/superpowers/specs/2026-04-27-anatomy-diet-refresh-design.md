# Anatomy And Diet Refresh Design

## Goal

Make the interactive full-body muscle map visually match the provided reference more closely, and expand the diet area with more beginner-friendly foods plus goal-based meal plans.

## Anatomy Map

The current two SVG maps stay as inline SVG so the existing `.muscle-zone[data-muscle]` click behavior remains intact. The front and back figures will be replaced with a cleaner reference-style drawing: light figure fills, dark blue-gray outlines, broader shoulders, more natural arms, clearer torso, pelvis, thigh, calf, chest, back, glute, and abdominal divisions. The anatomy map version becomes `4`.

## Diet Area

The `foods` data expands from 9 entries to 18 entries, keeping the existing card layout. A new `mealPlans` dataset adds three plans: fat loss, muscle gain, and maintenance. The selected macro goal highlights the matching meal plan and updates when the user changes the goal selector.

## Verification

Static verification checks anatomy version `4`, all 12 required muscle zones, expanded food data, and meal plan data. Browser verification checks equipment images, every muscle drawer, expanded diet cards, meal plan visibility, and goal-linked highlighting.
