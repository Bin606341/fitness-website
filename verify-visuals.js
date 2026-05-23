const fs = require("fs");
const path = require("path");

const root = __dirname;
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function count(pattern, source) {
  return (source.match(pattern) || []).length;
}

assert(
  count(/data-anatomy-version="6"/g, index) === 2,
  "Expected both body maps to use visibly simplified anatomy version 6."
);
assert(index.includes("anatomy-reference-map"), "Expected anatomy maps to use the reference-style class.");
assert(index.includes("muscle-shapes"), "Expected anatomy maps to include a visible muscle shape layer.");
const visibleMuscleShapeCount = count(/class="muscle-shape"/g, index);
assert(
  visibleMuscleShapeCount >= 20 && visibleMuscleShapeCount <= 32,
  `Expected simplified anatomy to use 20-32 visible muscle shapes, found ${visibleMuscleShapeCount}.`
);
assert(index.includes("data-shape-muscle"), "Expected visible muscle shapes to be linkable to muscle ids.");
assert(
  count(/\.muscle-shape\[data-shape-muscle=/g, styles) >= 10,
  "Expected simplified anatomy muscle groups to use distinct visible color styling."
);
[
  "shoulders",
  "chest",
  "abs",
  "biceps",
  "triceps",
  "forearms",
  "lats",
  "quads",
  "hamstrings",
  "calves",
  "glutes"
].forEach((muscleId) => {
  assert(index.includes(`data-shape-muscle="${muscleId}"`), `Missing simplified anatomy shape for: ${muscleId}`);
});

[
  "front-head",
  "front-torso",
  "front-pelvis",
  "back-head",
  "back-torso",
  "back-pelvis"
].forEach((landmark) => {
  assert(index.includes(`data-landmark="${landmark}"`), `Missing anatomy landmark: ${landmark}`);
});

assert(
  count(/class="muscle-zone"/g, index) >= 22,
  "Expected the redrawn map to keep the simplified clickable muscle zones."
);

const requiredMuscles = [
  "chest",
  "shoulders",
  "biceps",
  "abs",
  "quads",
  "calves",
  "traps",
  "lats",
  "lowerBack",
  "triceps",
  "glutes",
  "hamstrings"
];

requiredMuscles.forEach((muscle) => {
  assert(index.includes(`data-muscle="${muscle}"`), `Missing clickable muscle zone: ${muscle}`);
});

assert(app.includes("visualSources"), "Expected visual source mapping to exist.");
assert(count(/\{\s*name:/g, app.match(/const foods = \[[\s\S]*?\];/)?.[0] || "") >= 18, "Expected at least 18 diet food entries.");
assert(app.includes("const mealPlans"), "Expected meal plan recommendation data to exist.");
["loss", "gain", "maintain"].forEach((goal) => {
  assert(app.includes(`${goal}: {`), `Expected meal plan for goal: ${goal}`);
});
assert(app.includes("renderMealPlans"), "Expected meal plan rendering helper to exist.");
assert(app.includes("revealMealPlan"), "Expected meal plans to stay hidden until a user selects a goal.");
assert(app.includes("meal-card-image"), "Expected meal plan meals to render image cards.");
assert(index.includes("mealPlanGrid"), "Expected diet page to include the meal plan grid.");
assert(index.includes("id=\"mealSection\""), "Expected diet page to expose a hideable meal section.");
assert(styles.includes(".meal-plan-card"), "Expected meal plan card styling to exist.");
assert(app.includes("renderVisual"), "Expected visual rendering helper to exist.");
assert(app.includes("renderExerciseMotion"), "Expected exercise teaching cards to render dynamic motion media.");
assert(app.includes("exerciseRenderSvg"), "Expected local exercise render helper to exist.");
assert(app.includes("equipmentRenderSvg"), "Expected local equipment render helper to exist.");
assert(app.includes("exercise-photo"), "Expected exercises to render realistic photo cards.");
assert(app.includes("equipment-photo"), "Expected equipment cards to render realistic photo cards.");
assert(app.includes("assets/media/exercises/"), "Expected exercise teaching media to reference local video exercise assets.");
assert(app.includes("assets/images/meals/"), "Expected meal plan recommendations to reference local meal images.");
assert(app.includes("assets/images/exercises/"), "Expected exercise visuals to reference local exercise images.");
assert(app.includes("assets/images/equipment/"), "Expected equipment visuals to reference local equipment images.");
assert(app.includes("<img"), "Expected visual cards to render real image tags.");
assert(app.includes("onerror="), "Expected real images to keep the SVG fallback on load failure.");
assert(app.includes("commonsFilePage"), "Expected image credits to link back to Commons file pages.");
assert(!app.includes("commonsFileUrl"), "Expected visuals to avoid external Commons image URLs.");
assert(!app.includes("Special:FilePath"), "Expected visuals to avoid remote image hotlinks.");
assert(app.includes("Dumbbells on rack 20180112.jpg"), "Expected dumbbell equipment card to use the cleaner dumbbell rack photo.");
assert(!app.includes("Dumbbells in a local Gym.jpg"), "Expected rusty local gym dumbbell photo to be replaced.");

const localImagePaths = [...app.matchAll(/path:\s*"([^"]+)"/g)].map((match) => match[1]);
assert(localImagePaths.length >= 28, "Expected most visual sources to have local image paths.");
localImagePaths.forEach((assetPath) => {
  const absolutePath = path.join(root, assetPath);
  assert(fs.existsSync(absolutePath), `Missing local visual asset: ${assetPath}`);
  assert(fs.statSync(absolutePath).size > 1024, `Local visual asset is unexpectedly small: ${assetPath}`);
});

const localMealPaths = [...app.matchAll(/image:\s*"([^"]*assets\/images\/meals\/[^"]+)"/g)].map((match) => match[1]);
assert(localMealPaths.length >= 12, `Expected 12 local meal recommendation images, found ${localMealPaths.length}.`);
localMealPaths.forEach((assetPath) => {
  const absolutePath = path.join(root, assetPath);
  assert(fs.existsSync(absolutePath), `Missing local meal asset: ${assetPath}`);
  assert(fs.statSync(absolutePath).size > 1024, `Local meal asset is unexpectedly small: ${assetPath}`);
});

const localMotionPaths = [
  ...app.matchAll(/src:\s*"([^"]*assets\/media\/exercises\/[^"]+)"/g),
  ...[...app.matchAll(/frames:\s*\[[^\]]+\]/g)]
    .flatMap((match) => [...match[0].matchAll(/"([^"]*assets\/media\/exercises\/[^"]+)"/g)])
].map((match) => match[1]);
assert(localMotionPaths.length >= 24, `Expected dynamic local exercise media for every teaching action, found ${localMotionPaths.length}.`);
localMotionPaths.forEach((assetPath) => {
  const absolutePath = path.join(root, assetPath);
  assert(fs.existsSync(absolutePath), `Missing local exercise motion asset: ${assetPath}`);
  assert(fs.statSync(absolutePath).size > 1024, `Local exercise motion asset is unexpectedly small: ${assetPath}`);
});

const exerciseMotionBlock = app.match(/const exerciseMotionAssets = \{[\s\S]*?\n\};\n\nconst muscleData/)?.[0] || "";
assert(!exerciseMotionBlock.includes('type: "gif"'), "Expected teaching media to avoid abstract GIF motion blocks.");
assert(!exerciseMotionBlock.includes('type: "frames"'), "Expected teaching media to avoid frame-swap diagrams.");
assert(count(/type:\s*"video"/g, exerciseMotionBlock) >= 24, "Expected every teaching action to use a real-person video.");
assert(count(/\.mp4"|\.webm"/g, exerciseMotionBlock) >= 24, "Expected teaching video sources to be mp4/webm files.");

assert(
  count(/motion-arrow/g, app) >= 12,
  "Expected fallback exercise diagrams to include motion arrows for clear movement direction."
);
assert(
  count(/target-highlight/g, app) >= 12,
  "Expected fallback exercise diagrams to include highlighted target muscles or contact points."
);
assert(
  count(/machine-part/g, app) >= 18,
  "Expected fallback equipment diagrams to include recognizable machine parts."
);

assert(styles.includes(".exercise-visual"), "Expected exercise visual styling to exist.");
assert(styles.includes(".exercise-motion"), "Expected exercise motion media styling to exist.");
assert(styles.includes(".motion-video"), "Expected real-person exercise video styling to exist.");
assert(styles.includes(".meal-section.is-hidden"), "Expected meal recommendation section to support hidden state.");
assert(styles.includes(".meal-card-image"), "Expected image styling for meal recommendation cards.");
assert(styles.includes(".photo-visual"), "Expected realistic photo styling to exist.");
assert(styles.includes(".render-scene"), "Expected local 3D render scene styling to exist.");
assert(styles.includes(".visual-fallback"), "Expected photo fallback styling to exist.");

console.log("visual source verification passed");
