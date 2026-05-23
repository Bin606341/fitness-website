# Anatomy V5 Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the body-map SVGs with separate visible anatomy and click-target layers so the maps look closer to the provided reference while retaining all interactions.

**Architecture:** Keep the app static. Replace the two inline SVG maps in `index.html`, add `.muscle-shape` styling in `styles.css`, and extend JS hover/selection helpers to synchronize visible muscle shapes.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node verification, Playwright browser verification.

---

### Task 1: Verification First

**Files:**
- Modify: `verify-visuals.js`
- Modify: `tests/verify-browser-visuals.js`

- [ ] Require `data-anatomy-version="5"`.
- [ ] Require `.muscle-shape` elements and a `data-shape-muscle` marker.
- [ ] Run verification and confirm failure before implementation.

### Task 2: SVG Redraw

**Files:**
- Modify: `index.html`

- [ ] Replace the front body SVG with version 5 visible shapes and transparent zones.
- [ ] Replace the back body SVG with version 5 visible shapes and transparent zones.
- [ ] Preserve all required `data-muscle` ids.

### Task 3: Styling And Interaction

**Files:**
- Modify: `styles.css`
- Modify: `app.js`

- [ ] Style `.muscle-shape` as the visible layer.
- [ ] Style `.muscle-zone` as transparent click targets with hover overlay.
- [ ] Sync `.muscle-shape.is-hovered` and `.muscle-shape.is-selected` in JS.

### Task 4: Verify

**Files:**
- Run only

- [ ] Run `node --check app.js`.
- [ ] Run `node verify-visuals.js`.
- [ ] Run the Playwright browser verification command.
