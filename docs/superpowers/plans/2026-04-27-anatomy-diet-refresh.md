# Anatomy And Diet Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redraw the interactive anatomy map to match the provided reference style and expand the diet area with more foods plus goal-based meal plan recommendations.

**Architecture:** Keep the app as a static HTML/CSS/vanilla JS site. Replace only the inline SVG body-map shapes and add diet data/rendering in `app.js`; preserve the existing view navigation, drawer, and macro calculator.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node verification script, Playwright browser verification.

---

### Task 1: Verification First

**Files:**
- Modify: `verify-visuals.js`
- Modify: `tests/verify-browser-visuals.js`

- [ ] **Step 1: Add static expectations**

Require `data-anatomy-version="4"`, `anatomy-reference-map`, at least 18 food entries, and a `mealPlans` data structure containing `loss`, `gain`, and `maintain`.

- [ ] **Step 2: Add browser expectations**

Check that the diet view renders at least 18 `.food-card` elements and 3 `.meal-plan-card` elements, and that changing the `#goal` select highlights the corresponding meal plan.

- [ ] **Step 3: Run verification and watch it fail**

Run `node verify-visuals.js` and the browser verification command. Expected: fail before implementation because anatomy version remains `3` and meal plan UI does not exist.

### Task 2: Redraw Anatomy SVGs

**Files:**
- Modify: `index.html`
- Modify: `styles.css`

- [ ] **Step 1: Replace front body map**

Update the front `<svg class="body-map">` to version `4` with reference-style paths and aligned `muscle-zone` paths for shoulders, chest, biceps, abs, quads, and calves.

- [ ] **Step 2: Replace back body map**

Update the back `<svg class="body-map">` to version `4` with reference-style paths and aligned `muscle-zone` paths for traps, shoulders, lats, lowerBack, triceps, glutes, hamstrings, and calves.

- [ ] **Step 3: Adjust styles**

Use `anatomy-reference-map`, `.anatomy-detail`, and existing `.muscle-zone` styles to keep a clean reference-like visual while preserving hover/selection behavior.

### Task 3: Expand Diet Data And Meal Plans

**Files:**
- Modify: `app.js`
- Modify: `index.html`
- Modify: `styles.css`

- [ ] **Step 1: Expand `foods`**

Add beginner-friendly foods such as sweet potato, whole wheat bread, Greek yogurt, shrimp, chicken thigh, milk, avocado, nuts, and spinach.

- [ ] **Step 2: Add `mealPlans`**

Create `loss`, `gain`, and `maintain` plans with meal lists and short guidance.

- [ ] **Step 3: Render meal plan cards**

Add a `#mealPlanGrid` container and implement `renderMealPlans(goal)` so `renderMacroResult()` updates the active meal plan.

- [ ] **Step 4: Add CSS**

Style meal plan cards as compact, scannable cards that fit the existing diet area.

### Task 4: Final Verification

**Files:**
- Run only

- [ ] **Step 1: Run syntax/static checks**

Run `node --check app.js` and `node verify-visuals.js`. Expected: both pass.

- [ ] **Step 2: Run browser verification**

Run the Playwright browser verification command. Expected: pass and refresh the verification screenshot.

## Self-Review

- Spec coverage: anatomy visual refresh, diet expansion, and meal plan recommendations are all covered.
- Placeholder scan: no placeholder implementation steps remain.
- Type consistency: `foods`, `mealPlans`, `renderMealPlans`, `#mealPlanGrid`, and `.meal-plan-card` are named consistently.
