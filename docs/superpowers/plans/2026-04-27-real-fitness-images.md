# Real Fitness Images Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace abstract equipment and muscle-drawer exercise visuals with local real-image assets and preserve SVG fallbacks.

**Architecture:** Keep the single-page static app structure. Extend `visualSources` metadata with local paths, render `<img>` before the current fallback SVG, and verify that every referenced local asset exists.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node verification script, Wikimedia Commons image files.

---

### Task 1: Add Failing Verification

**Files:**
- Modify: `verify-visuals.js`

- [ ] **Step 1: Add checks for local image rendering**

Add assertions that `renderVisual()` outputs local image paths, image tags, credit links, and no remote hotlinks.

- [ ] **Step 2: Run verification and watch it fail**

Run: `node verify-visuals.js`

Expected: FAIL because `app.js` still renders local SVG scenes instead of `<img>` assets.

### Task 2: Download Local Visual Assets

**Files:**
- Create: `assets/images/equipment/*.jpg`
- Create: `assets/images/exercises/*.jpg`

- [ ] **Step 1: Download equipment images**

Use Wikimedia Commons `Special:FilePath` URLs for the files already listed in `visualSources.equipment`, saving them with stable lowercase names.

- [ ] **Step 2: Download exercise images**

Use Wikimedia Commons `Special:FilePath` URLs for the files already listed in `visualSources.exercises`, saving them with stable lowercase names.

- [ ] **Step 3: Confirm files exist**

Run: `Get-ChildItem -Recurse assets\images`

Expected: The listed equipment and exercise images exist and are non-empty.

### Task 3: Render Local Images

**Files:**
- Modify: `app.js`
- Modify: `styles.css`

- [ ] **Step 1: Add local path metadata**

Add `path` values to each `visualSources` entry, using `assets/images/equipment/<name>.jpg` or `assets/images/exercises/<name>.jpg`.

- [ ] **Step 2: Update `renderVisual()`**

Render an `<img>` when a source path exists, link credit text to the Commons file page, and attach an `onerror` handler that toggles `has-error`. Keep the current fallback SVG inside `.visual-fallback`.

- [ ] **Step 3: Adjust CSS**

Keep `.photo-visual img` cover behavior. Make sure image figures still fill their card and fallback SVGs display only on `has-error`.

### Task 4: Verify Behavior

**Files:**
- Modify: `verify-visuals.js`

- [ ] **Step 1: Run automated verification**

Run: `node verify-visuals.js`

Expected: PASS with all visual source checks satisfied.

- [ ] **Step 2: Open the local page**

Use a local static server or direct file open and inspect the equipment area and a clicked muscle drawer.

Expected: Equipment cards and exercise cards show real local images, while the interactive body map remains usable.

## Self-Review

- Spec coverage: all requested visual replacement areas are covered.
- Placeholder scan: no placeholder implementation steps remain.
- Type consistency: `visualSources`, `renderVisual()`, `.photo-visual`, and `.visual-fallback` names match the existing codebase.
