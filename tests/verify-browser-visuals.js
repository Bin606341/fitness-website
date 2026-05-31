const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const pageUrl = pathToFileURL(path.join(root, "index.html")).href;
const browserPath = process.env.PLAYWRIGHT_EXECUTABLE ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const muscleIds = [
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

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });

  try {
    await page.goto(pageUrl, { waitUntil: "networkidle" });

    const anatomyVersions = await page.$$eval(".body-map", (maps) => maps.map((map) => map.dataset.anatomyVersion));
    assert(anatomyVersions.length === 2, `Expected 2 body maps, found ${anatomyVersions.length}.`);
    anatomyVersions.forEach((version) => {
      assert(version === "6", `Expected visibly simplified anatomy map version 6, found ${version}.`);
    });
    const visibleMuscleShapes = await page.locator(".muscle-shape").count();
    assert(
      visibleMuscleShapes >= 20 && visibleMuscleShapes <= 32,
      `Expected simplified anatomy to use 20-32 visible muscle shapes, found ${visibleMuscleShapes}.`
    );
    const visibleMuscleFills = await page.$$eval(".muscle-shape", (shapes) =>
      [...new Set(shapes.map((shape) => getComputedStyle(shape).fill))]
    );
    assert(visibleMuscleFills.length >= 6, `Expected muscle groups to have distinct visible fills, found ${visibleMuscleFills.length}.`);
    assert(
      !visibleMuscleFills.includes("rgb(244, 244, 245)") && !visibleMuscleFills.includes("rgb(247, 248, 250)"),
      "Expected muscle fills to be visibly different from the body base fill."
    );
    await page.screenshot({ path: path.join(root, "verification-anatomy-refresh.png"), fullPage: true });

    await page.click('[data-view="equipment"]');
    await page.waitForSelector("#equipmentGrid img");
    await page.waitForFunction(() =>
      [...document.querySelectorAll("#equipmentGrid img")].every((image) =>
        image.complete && image.naturalWidth > 0 && image.naturalHeight > 0
      )
    );

    const equipmentImages = await page.$$eval("#equipmentGrid img", (images) =>
      images.map((image) => ({
        src: image.getAttribute("src"),
        complete: image.complete,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight
      }))
    );

    assert(equipmentImages.length >= 9, `Expected at least 9 equipment images, found ${equipmentImages.length}.`);
    equipmentImages.forEach((image) => {
      assert(image.src.startsWith("assets/images/equipment/"), `Unexpected equipment image path: ${image.src}`);
      assert(image.complete && image.naturalWidth > 0 && image.naturalHeight > 0, `Equipment image failed to load: ${image.src}`);
    });

    await page.click('[data-view="teaching"]');

    for (const muscleId of muscleIds) {
      await page.locator(`.muscle-zone[data-muscle="${muscleId}"]`).first().click({ force: true });
      const selectedVisibleShapes = await page.locator(`.muscle-shape[data-shape-muscle="${muscleId}"].is-selected`).count();
      assert(selectedVisibleShapes > 0, `Expected selected visible muscle shapes for ${muscleId}.`);
      await page.waitForSelector("#drawerContent .exercise-motion");
      await page.waitForFunction(() =>
        [...document.querySelectorAll("#drawerContent video")].every((video) =>
          video.readyState >= 1 && video.videoWidth > 0 && video.videoHeight > 0
        )
      );

      const motionMedia = await page.$$eval("#drawerContent .exercise-motion", (motions) =>
        motions.map((motion) => ({
          type: motion.dataset.motionType,
          videos: [...motion.querySelectorAll("video")].map((video) => ({
            source: video.querySelector("source")?.getAttribute("src"),
            poster: video.getAttribute("poster"),
            duration: video.duration,
            readyState: video.readyState,
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight
          }))
        }))
      );

      assert(motionMedia.length >= 2, `Expected at least 2 exercise motion blocks for ${muscleId}, found ${motionMedia.length}.`);
      motionMedia.forEach((motion) => {
        assert(motion.type === "video", `Expected real-person video for ${muscleId}, found ${motion.type}.`);
        assert(motion.videos.length === 1, `Expected one video element for ${muscleId}, found ${motion.videos.length}.`);
        motion.videos.forEach((video) => {
          assert(video.source?.startsWith("assets/media/exercises/"), `Unexpected video path for ${muscleId}: ${video.source}`);
          assert(video.source.endsWith(".mp4") || video.source.endsWith(".webm"), `Expected mp4/webm video for ${muscleId}: ${video.source}`);
          assert(video.poster?.endsWith(".webp"), `Expected a webp poster for ${muscleId}: ${video.poster}`);
          assert(video.duration >= 2, `Expected a useful action clip for ${muscleId}, got ${video.duration}s: ${video.source}`);
          assert(video.duration <= 18, `Expected a concise action clip for ${muscleId}, got ${video.duration}s: ${video.source}`);
          assert(video.readyState >= 1, `Video metadata failed to load for ${muscleId}: ${video.source}`);
          assert(video.videoWidth > 0 && video.videoHeight > 0, `Video has no dimensions for ${muscleId}: ${video.source}`);
        });
      });

      if (muscleId !== muscleIds[muscleIds.length - 1]) {
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector(".drawer.is-open"));
      }
    }

    await page.screenshot({ path: path.join(root, "verification-real-images.png"), fullPage: true });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".drawer.is-open"));

    await page.click('[data-view="diet"]');
    await page.waitForSelector("#foodGrid .food-card");
    const initialMealSectionHidden = await page.locator("#mealSection").evaluate((section) =>
      section.hidden || section.classList.contains("is-hidden")
    );
    assert(initialMealSectionHidden, "Expected meal recommendations to be hidden before the user selects a goal.");
    const initialPlanCount = await page.locator("#mealPlanGrid .meal-plan-card").count();
    assert(initialPlanCount === 0, `Expected no initial meal plan card, found ${initialPlanCount}.`);

    await page.locator("#bodyWeight").fill("");
    await page.locator("#bodyWeight").type("82");
    const typedWeight = await page.locator("#bodyWeight").inputValue();
    assert(typedWeight === "82", `Expected body weight to support manual typing 82, found ${typedWeight}.`);
    await page.selectOption("#goal", "maintain");
    await page.waitForFunction(() => document.querySelector("#macroResult")?.textContent.includes("2460-2870"));

    const foodCount = await page.locator("#foodGrid .food-card").count();
    assert(foodCount >= 18, `Expected at least 18 food cards, found ${foodCount}.`);

    for (const goal of ["loss", "gain", "maintain"]) {
      await page.selectOption("#goal", goal);
      await page.waitForFunction((expectedGoal) => {
        const cards = [...document.querySelectorAll("#mealPlanGrid .meal-plan-card")];
        const images = [...document.querySelectorAll("#mealPlanGrid .meal-card-image img")];
        return !document.querySelector("#mealSection").hidden &&
          cards.length === 1 &&
          cards[0].dataset.plan === expectedGoal &&
          cards[0].classList.contains("is-active") &&
          images.length === 4 &&
          images.every((image) =>
            image.getAttribute("src").startsWith("assets/images/meals/") &&
            image.getAttribute("src").endsWith(".jpg") &&
            image.complete &&
            image.naturalWidth > 0 &&
            image.naturalHeight > 0
          );
      }, goal);
      const mealWebpSources = await page.locator("#mealPlanGrid picture source[type=\"image/webp\"]").count();
      assert(mealWebpSources === 4, `Expected 4 WebP sources for the active meal plan, found ${mealWebpSources}.`);
    }
    await page.screenshot({ path: path.join(root, "verification-diet-plans.png"), fullPage: true });
  } finally {
    await browser.close();
  }
})();
