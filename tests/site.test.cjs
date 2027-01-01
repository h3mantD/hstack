const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium } = require("playwright");

const home = pathToFileURL(resolve(__dirname, "../docs/index.html")).href;
let browser;
before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => {
  await browser?.close();
});

async function openSite(t, hash = "") {
  const page = await browser.newPage({ viewport: { width: 375, height: 720 } });
  t.after(() => page.close());
  page.setDefaultTimeout(3000);
  await page.goto(home + hash);
  return page;
}

test("the explorer distinguishes main from stable and the prerelease", async (t) => {
  const page = await openSite(t);
  assert.equal(await page.innerText("#release"), "Stable v0.3.0");
  const intro = await page.innerText(".hero p");
  assert.match(intro, /57 skills on main/);
  assert.match(intro, /Stable has 56/);
  await page.fill("#query", "orchestrate");
  await page.click('[aria-label="Select orchestrate"]');
  await page.click("#builder");
  assert.match(await page.innerText("#builder-options p"), /hstack@v0\.4\.0-draft/);
  assert.equal(await page.textContent("#custom"), "npx skills add h3mantD/hstack --skill orchestrate");
});

test("copy feedback belongs to the current command only", async (t) => {
  const page = await openSite(t);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
    });
  });
  await page.click("#builder");
  await page.click("#core");
  const copy = page.locator('[data-copy="custom"]');
  await copy.click();
  await page.selectOption("#agent", "codex");
  assert.equal(await copy.innerText(), "Copy command");
  await copy.click();
  assert.equal(
    await page.evaluate(() => window.copied),
    await page.innerText("#custom"),
  );
  await page.click("#clear");
  assert.equal(await copy.innerText(), "Copy command");
  assert(await copy.isDisabled());
});

test("selection survives filtering and keyboard removal keeps focus", async (t) => {
  const page = await openSite(t);
  await page.click('[data-skill="onboard-repo"]');
  await page.click('[data-skill="audit-context"]');
  await page.fill("#query", "no matches");
  await page.click("#builder");
  await page.locator("#picked button").first().press("Enter");
  assert(
    await page
      .locator("#picked button")
      .evaluate((b) => b === document.activeElement),
  );
  await page.locator("#picked button").press("Enter");
  assert(
    await page.locator("#core").evaluate((b) => b === document.activeElement),
  );
  await page.keyboard.press("Escape");
  assert.match(await page.innerText("#selection-count"), /^0 selected$/);
});

test("reverse tabbing never hides filters under the sticky header", async (t) => {
  const page = await openSite(t, "#skills");
  await page.locator("[data-skill]").nth(7).focus();
  for (let i = 0; i < 19; i++) {
    await page.keyboard.press("Shift+Tab");
    assert(
      await page.evaluate(() => {
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      }),
      await page.evaluate(() => document.activeElement.outerHTML.slice(0, 90)),
    );
  }
});

test("skill search navigates directly to the card, including after reload", async (t) => {
  const page = await openSite(t, "#docs/catalog");
  for (const { name } of require("../catalog.json").skills) {
    await page.fill("#find-guide", name);
    assert.equal(
      await page.locator("#pages a").first().getAttribute("href"),
      "#docs/catalog/skill-" + name,
    );
  }
  await page.fill("#find-guide", "prototype");
  await page.locator("#pages a").first().click();
  for (let i = 0; i < 2; i++) {
    if (i) await page.reload();
    const y = await page
      .locator('.skill-title a:text-is("prototype")')
      .evaluate((a) => a.getBoundingClientRect().y);
    assert(y >= 0 && y < 720);
  }
});

test("black background survives reload, landmarks are named and samples accept keyboard focus", async (t) => {
  const page = await openSite(t, "#docs/installation");
  await page.evaluate(() => localStorage.setItem("hstack:theme", "light"));
  await page.reload();
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(0, 0, 0)");
  const labels = await page
    .locator("#docs aside")
    .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
  assert(labels.every(Boolean) && new Set(labels).size === 2);
  assert(
    await page
      .locator("#prose pre")
      .evaluateAll(
        (blocks) =>
          blocks.length > 0 && blocks.every((el) => el.tabIndex === 0),
      ),
  );
});

test("a long mobile command uses one scroll area with actions in reach", async (t) => {
  const page = await openSite(t);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.click("#builder");
  await page.click("#core");
  const body = page.locator(".builder-content");
  assert(await body.evaluate((el) => el.scrollHeight > el.clientHeight));
  for (const selector of ["#picked", "#custom", "dialog[aria-labelledby=title]"]) {
    assert(
      await page
        .locator(selector)
        .evaluate(
          (el) =>
            el.scrollHeight === el.clientHeight &&
            el.scrollWidth === el.clientWidth,
        ),
      selector,
    );
  }
  for (const position of [0, 1]) {
    await body.evaluate(
      (el, p) => (el.scrollTop = el.scrollHeight * p),
      position,
    );
    for (const selector of ["#close", "[data-copy=custom]"]) {
      assert(
        await page.locator(selector).evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight;
        }),
      );
    }
  }
});

test("delayed clipboard completion cannot confirm an edited selection", async (t) => {
  const page = await openSite(t);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () =>
          new Promise((resolve) => {
            window.finishCopy = resolve;
          }),
      },
    });
  });
  await page.click("#builder");
  await page.click("#core");
  const copy = page.locator('[data-copy="custom"]');
  await copy.click();
  await page.locator("#picked button").first().click();
  await page.evaluate(() => window.finishCopy());
  assert.equal(await copy.innerText(), "Copy command");
  assert(await copy.isEnabled());
});

test("search treats spaces and hyphens alike without changing skill names", async (t) => {
  const page = await openSite(t);
  for (const name of ["code-review", "fix-bug", "onboard-repo"]) {
    await page.fill("#query", name.toUpperCase().replace("-", "   "));
    assert.equal(
      await page.locator("article a mark").first().textContent(),
      name,
    );
  }
  await page.fill("#query", "[.*");
  assert(await page.isVisible("#empty"));
  await page.click('nav a[href^="#docs"]');
  await page.fill("#find-guide", "Code review");
  assert.equal(
    await page.locator("#pages a").first().getAttribute("href"),
    "#docs/catalog/skill-code-review",
  );
});

test("metadata search reveals details and in-guide navigation keeps them open", async (t) => {
  const page = await openSite(t, "#docs/catalog");
  await page.fill("#find-guide", "read only");
  await page.click('#pages a[href="#docs/catalog/skill-audit-context"]');
  await page.waitForSelector("#skill-audit-context.search-match");
  const info = page.locator("#skill-audit-context dd").nth(1);
  assert(await info.isVisible());
  await page.selectOption(".category-jump", "planning");
  await page.waitForURL("**/catalog/planning");
  await page.waitForSelector("#planning:focus");
  assert(await info.isVisible());
});

test("the same section can be selected twice in either mobile timeline", async (t) => {
  const page = await openSite(t);
  for (const [guide, id] of [
    ["workflows", "standard-feature"],
    ["catalog", "development"],
  ]) {
    await page.goto(home + "#docs/" + guide);
    await page.waitForSelector("#" + id);
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.selectOption(".category-jump", id);
      await page.waitForFunction(
        (id) => document.getElementById(id).getBoundingClientRect().top < 80,
        id,
      );
    }
  }
});

test("desktop outline follows scrolling", async (t) => {
  const page = await openSite(t, "#docs/catalog");
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const id of ["quality", "planning"]) {
    await page.evaluate(
      (id) => document.getElementById(id).scrollIntoView(),
      id,
    );
    await page.waitForSelector(
      '#outline [aria-current="location"][href="#docs/catalog/' + id + '"]',
    );
    assert.equal(await page.locator("#outline [aria-current]").count(), 1);
  }
});

test("command preview stays in reach and shows the exact clipboard text", async (t) => {
  const page = await openSite(t);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
    }),
  );
  await page.click("#builder");
  await page.click("#core");
  await page.selectOption("#agent", "codex");
  const preview = page.locator("#preview-command");
  assert(
    await preview.evaluate(
      (el) => el.getBoundingClientRect().bottom <= innerHeight,
    ),
  );
  await preview.click();
  assert(await page.isVisible("#custom"));
  await page.click('[data-copy="custom"]');
  assert.equal(
    await page.evaluate(() => window.copied),
    await page.innerText("#custom"),
  );
  await preview.click();
  assert(await page.isHidden("#custom"));
  assert.equal(await page.locator("#picked button").count(), 14);
});

test("Back returns to the link that opened another guide", async (t) => {
  const page = await openSite(t, "#docs/installation");
  await page.evaluate(() => (history.scrollRestoration = "manual"));
  const source = page.locator('#prose a[href="#docs/project-context"]').last();
  await source.click();
  await page.waitForSelector("#adr-lifecycle");
  await page.goBack();
  await page.waitForSelector("#troubleshooting");
  await page.waitForFunction(
    () =>
      document
        .querySelector('#prose a[href="#docs/project-context"]')
        .getBoundingClientRect().top < innerHeight,
  );
  const y = await source.evaluate((el) => el.getBoundingClientRect().top);
  assert(y >= 0 && y < 720);
});

test("search hints use the theme's muted color and tier badges are distinct", async (t) => {
  const page = await openSite(t);
  const colors = () =>
    page.evaluate(() => {
      const muted = getComputedStyle(document.querySelector(".search")).color;
      return {
        hints: [...document.querySelectorAll('input[type="search"]')].map(
          (el) => getComputedStyle(el, "::placeholder").color,
        ),
        muted,
        badges: ["specialist", "advanced"].map(
          (tier) =>
            getComputedStyle(document.querySelector("article ." + tier))
              .backgroundColor,
        ),
      };
    });
  const dark = await colors();
  assert.deepEqual(dark.hints, [dark.muted, dark.muted, dark.muted]);
  assert.notEqual(dark.badges[0], dark.badges[1]);
});

test("Build keeps the repair step active on the second pass", async (t) => {
  const page = await openSite(t);
  await page.check("#failure");
  for (const position of ["525", "650", "800"]) {
    await page.locator("#seek").fill(position);
    await page.click("#stations button:nth-child(2)");
    assert.equal(await page.innerText("#operation"), "fix-bug");
    assert.match(await page.innerText("#phase"), /5 \/ 8/);
  }
  await page.click("#restart");
  await page.click("#stations button:nth-child(2)");
  assert.equal(await page.innerText("#operation"), "implement");
});

test("pagination moves keyboard focus to the first visible skill", async (t) => {
  const page = await openSite(t, "#skills");
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 750 });
    for (const id of ["#next", "#previous"]) {
      await page.locator(id).press("Enter");
      const first = page.locator("#cards article:visible").first();
      assert(await first.locator("a").evaluate((a) => a.matches(":focus")));
      await page.keyboard.press("Tab");
      assert(await first.locator("button").evaluate((b) => b.matches(":focus")));
    }
  }
});

async function chooseWorkflow(page, name) {
  await page.locator("#filmstrip").getByRole("button", { name, exact: true }).click();
}

test("factory repair loop and workflow installation", async (t) => {
  const page = await openSite(t);
  await page.check("#failure");
  await page.click("#stations button:nth-child(4)");
  assert.match(await page.innerText("#phase"), /FAILED/);
  await page.locator("#seek").fill("525");
  assert.equal(await page.innerText("#operation"), "fix-bug");
  await page.click("#add");
  assert.equal(await page.locator("#picked button").count(), 6);
  await page.click("#close");
  await chooseWorkflow(page, "Bug fix");
  assert.equal(await page.locator("#stations button").count(), 4);
  assert.equal(await page.isVisible("#failure"), false);
});

test("guide icons and skill pagination survive search", async (t) => {
  const page = await openSite(t, "#docs/getting-started");
  assert.equal(await page.locator("#pages canvas").count(), 8);
  await page.selectOption("#section-jump", "2-onboard-your-repository");
  await page.waitForURL(home + "#docs/getting-started/2-onboard-your-repository");
  await page.click('nav a[href="#skills"]');
  await page.click("#next");
  assert.match(await page.innerText("#pages-count"), /^2 /);
  await page.fill("#query", "onboard repo");
  await page.waitForSelector('[data-skill="onboard-repo"]');
  assert.equal(await page.isVisible("#next"), false);
});

test("Back closes the command builder without losing the selection", async (t) => {
  const page = await openSite(t, "#docs/catalog");
  await page.click('nav a[href="#skills"]');
  await page.click('[data-skill="onboard-repo"]');
  await page.click("#builder");
  await page.click("#preview-command");
  await page.goBack();
  await page.waitForSelector("#docs");
  assert.equal(await page.isVisible("dialog"), false);
  await page.goForward();
  await page.waitForSelector("#skills");
  assert.equal(await page.innerText("#selection-count"), "1 selected");
});

test("reopening a cached guide restores its browser title", async (t) => {
  const page = await openSite(t, "#docs/getting-started");
  const title = await page.title();
  await page.click('nav a[href="#skills"]');
  await page.waitForSelector("#skills");
  assert.notEqual(await page.title(), title);
  await page.click('nav a[href="#docs/getting-started"]');
  await page.waitForSelector("#docs");
  assert.equal(await page.title(), title);
});

for (const [guide, anchor] of [
  ["getting-started", "5-introduce-hstack-to-a-team"],
  ["installation", "installation-profiles"],
]) {
  test(
    "outline keeps the selected heading until scrolling: " + anchor,
    async (t) => {
      const page = await openSite(t, "#docs/" + guide);
      await page.setViewportSize({ width: 1366, height: 950 });
      const href = "#docs/" + guide + "/" + anchor;
      await page.click('#outline a[href="' + href + '"]');
      await page.waitForURL(home + href);
      await page.waitForFunction(
        (id) => document.activeElement.id === id,
        anchor,
      );
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      assert.equal(
        await page.getAttribute("#outline [aria-current]", "href"),
        href,
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForSelector(
        '#outline a:first-child[aria-current="location"]',
      );
    },
  );
}

test("only the most recent documentation copy shows feedback", async (t) => {
  const page = await openSite(t, "#docs/installation");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  const buttons = page.locator(".sample button");
  await buttons.first().click();
  assert.equal(await buttons.first().innerText(), "Copied");
  await buttons.nth(1).click();
  assert.equal(await buttons.nth(1).innerText(), "Copied");
  assert.equal(await buttons.first().innerText(), "Copy");
  await page.evaluate(() => {
    navigator.clipboard.writeText = () =>
      new Promise((resolve) => {
        window.finishCopy = resolve;
      });
  });
  await buttons.first().click();
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {};
  });
  await buttons.nth(1).click();
  await page.evaluate(() => window.finishCopy());
  assert.equal(await buttons.first().innerText(), "Copy");
  assert.equal(await buttons.nth(1).innerText(), "Copied");
});

const skillCount = require("../catalog.json").skills.length;
const tourTemplate = resolve(__dirname, "../skills/walkthrough/assets/tour.html");

test("offline walkthrough opens evidence for every component and connection", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  page.setDefaultTimeout(2500);
  await page.goto(pathToFileURL(tourTemplate).href);
  const data = JSON.parse(await page.textContent("#tour"));
  const items = [...data.layers.flatMap(layer => layer.nodes), ...data.links];
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const buttons = page.locator("#scene button");
    assert.equal(await buttons.count(), items.length);
    for (const [i, item] of items.entries()) {
      await buttons.nth(i).click();
      assert.equal(await page.textContent("#body"), item.text);
      assert.equal(await page.textContent("#inspect summary"), item.source);
      assert(await page.locator("path.active").count() > 0);
    }
    await page.click("#plus");
    assert(await page.locator("#port").evaluate(el => el.scrollWidth > el.clientWidth));
    await page.click("#reset");
    assert.equal(await page.locator("path.active").count(), 0);
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
});

test("walkthrough adapts to a new graph and stops playback at its last node", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  await page.clock.install();
  const code = '</script><script>window.injected = true</script>';
  const data = {
    title: "Order flow", snapshot: "Test", overview: "One order",
    question: "Where does the order go?", answer: "The queue",
    layers: [
      { name: "Input", nodes: [{ id: "api", name: "API", file: "api.js",
        text: "Accepts orders", source: "api.js L1", code }] },
      { name: "Storage", nodes: [{ id: "queue", name: "Queue", file: "queue.js",
        text: "Stores orders", source: "queue.js L1" }] },
    ],
    links: [{ from: "api", to: "queue", label: "sends",
      text: "One message per order", source: "api.js L2" }],
  };
  const html = require("node:fs").readFileSync(tourTemplate, "utf8");
  await page.setContent(html.replace(
    /(<script type="application\/json" id="tour">)[\s\S]*?<\/script>/,
    (_, start) => start + JSON.stringify(data).replaceAll("<", "\\u003c") + "</script>",
  ));
  assert.equal(await page.locator(".part").count(), 2);
  await page.click("#play");
  await page.clock.fastForward(14100);
  assert.equal(await page.textContent("#inspect pre"), code);
  assert.equal(await page.evaluate(() => window.injected), undefined);
  await page.clock.fastForward(14100);
  assert.equal(await page.textContent("#title"), "Queue");
  await page.clock.fastForward(30000);
  assert.equal(await page.textContent("#title"), "Queue");
  await page.click("#next");
  assert.equal(await page.textContent("#body"), data.overview);
});

test("HStack tour supports keyboard inspection and a complete guided tour", async (t) => {
  const page = await browser.newPage({ offline: true, colorScheme: "dark" });
  t.after(() => page.close());
  page.setDefaultTimeout(3000);
  await page.clock.install();
  await page.goto(pathToFileURL(resolve(__dirname, "../examples/hstack-walkthrough.html")).href);
  const data = JSON.parse(await page.textContent("#tour"));
  const nodes = data.layers.flatMap(layer => layer.nodes);
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 768 });
    await page.click("#reset");
    const controls = page.locator("#scene button");
    const overlaps = await controls.evaluateAll(buttons => {
      const rects = buttons.map(button => button.getBoundingClientRect());
      return rects.some((r, i) => rects.slice(i + 1).some(s =>
        r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom));
    });
    assert.equal(overlaps, false, "Graph controls overlap at " + width);
    assert(await page.locator("#port").evaluate(el => el.scrollHeight <= el.clientHeight), "Graph clipped at " + width);
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (width === 1280) assert((await page.locator("#next").boundingBox()).y < 725);
    for (const [index, item] of [...nodes, ...data.links].entries()) {
      await controls.nth(index).press("Enter");
      assert.equal(await page.textContent("#body"), item.text);
      assert.equal(await page.textContent("#inspect pre"), item.code);
      assert.equal(await page.locator("#inspect a").getAttribute("href"), item.local);
    }
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".active").count(), 0);
  }
  await page.click("#play");
  for (const step of data.steps.slice(1)) {
    await page.clock.fastForward(14100);
    assert.equal(await page.textContent("#title"), step.title);
  }
  await page.locator(".choices button").nth(1).click();
  assert.match(await page.textContent("#answer"), /catalog.js/);
  await page.locator("nav button").nth(2).click();
  assert.equal(await page.locator("option").count(), skillCount);
});

test("the standalone example uses the packaged viewer", () => {
  const { readFileSync } = require("node:fs");
  const viewer = file => readFileSync(file, "utf8").replace(
    /<script type="application\/json" id="tour">[\s\S]*?<\/script>/, "");
  assert.equal(viewer(resolve(__dirname, "../examples/hstack-walkthrough.html")), viewer(tourTemplate));
});

const tourExample = resolve(__dirname, "../examples/hstack-walkthrough.html");

test("phone selection keeps the graph target and explanation together", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  page.setDefaultTimeout(2500);
  for (const [width, height] of [[320, 568], [375, 667], [667, 375]]) {
    await page.setViewportSize({ width, height });
    for (const file of [tourExample, tourTemplate]) {
      await page.goto(pathToFileURL(file).href);
      for (const selector of [".part", ".wire"]) {
        const target = page.locator(selector).filter({ hasText: selector === ".part" ? /^Catalog/ : "input" });
        await target.click();
        const box = await target.boundingBox();
        const port = await page.locator("#port").boundingBox();
        assert(box.y >= Math.max(0, port.y), selector + " above visible graph at " + width);
        assert(box.y + box.height <= Math.min(height, port.y + port.height));
        const body = await page.locator("#body").boundingBox();
        assert(body.y >= 0 && body.y + 24 <= height);
      }
    }
  }
});

test("Catalog node and chapter share the interactive skill picker", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  await page.goto(pathToFileURL(tourExample).href);
  await page.locator(".part").filter({ hasText: /^Catalog/ }).click();
  const picker = page.getByRole("combobox", { name: "Inspect a skill" });
  assert.equal(await picker.locator("option").count(), skillCount);
  await picker.selectOption("implement");
  assert.match(await page.textContent("#answer"), /core · task-matched · scoped/);
  await page.getByRole("button", { name: "Return to Catalog" }).click();
  assert.equal(await picker.inputValue(), "implement");
});

test("HStack source evidence includes the claims and matches local lines", () => {
  const { readFileSync } = require("node:fs");
  const html = readFileSync(tourExample, "utf8");
  const tour = JSON.parse(html.split('id="tour">')[1].split("</script>")[0]);
  const graph = [...tour.layers.flatMap(layer => layer.nodes), ...tour.links];
  const evidence = [...graph, ...tour.steps.flatMap(step => step.refs)];
  for (const ref of evidence) {
    const [, file, start, end] = ref.source.match(/^(.+) · L(\d+)–(\d+)$/);
    assert.equal(ref.local, "../" + file);
    const lines = readFileSync(resolve(__dirname, ref.local), "utf8").split("\n");
    assert.equal(ref.code, lines.slice(Number(start) - 1, Number(end)).join("\n"), ref.source);
  }
  const excerpt = id => graph.find(item => item.id === id).code;
  for (const id of ["manifest", "group"]) {
    assert.match(excerpt(id), /"2-specialist"[\s\S]*"\.\/walkthrough"/);
  }
  assert.match(excerpt("ci"), /push, pull_request[\s\S]*contents: read/);
  assert.match(excerpt("metadata"), /inconsistent metadata/);
});

test("phone playback keeps the highlighted route and explanation in view", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  await page.clock.install();
  for (const [width, height] of [[320, 568], [375, 667], [568, 320], [667, 375], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const file of [tourExample, tourTemplate]) {
      await page.goto(pathToFileURL(file).href);
      await page.click("#play");
      const count = await page.locator("nav button").count();
      for (let i = 1; i < count; i++) {
        await page.clock.fastForward(14100);
        const result = await page.evaluate(() => {
          const port = document.querySelector("#port").getBoundingClientRect();
          const active = document.querySelector("#scene [aria-pressed=true]");
          const title = document.querySelector("#title").getBoundingClientRect();
          const play = document.querySelector("#play").getBoundingClientRect();
          const targets = active ? [active] : [...document.querySelectorAll("#scene button:not(.fade)")];
          return {
            visible: title.top >= -1 && play.top >= 0 && play.bottom <= innerHeight &&
              targets.length > 0 && targets.every(button => {
              const box = button.getBoundingClientRect();
              return box.top >= Math.max(0, port.top) - 1 &&
                box.bottom <= Math.min(innerHeight, port.bottom) + 1 &&
                box.left >= port.left - 1 && box.right <= port.right + 1;
            }),
            text: document.querySelector("#body").getBoundingClientRect().top,
          };
        });
        assert(result.visible && result.text >= 0 && result.text + 24 <= height,
          JSON.stringify({ width, file, i, result }));
      }
    }
  }
});

test("Fit keeps a tall graph visible on resize and selection reveals full symbols", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  const symbol = "DocumentRequestService.queueReminderAfterCommit()";
  const layers = Array.from({ length: 9 }, (_, i) => ({
    name: "Level " + i, nodes: [{ id: "n" + i, name: "Step " + i,
      file: "service.ts", symbol: i ? symbol : undefined, text: "Details", source: "service.ts L1" }],
  }));
  const links = layers.slice(1).map((_, i) => ({
    from: "n" + i, to: "n" + (i + 1), label: "calls", text: "Call site", source: "service.ts L2",
  }));
  const html = require("node:fs").readFileSync(tourTemplate, "utf8");
  await page.setContent(html.replace(/(<script type="application\/json" id="tour">)[\s\S]*?<\/script>/,
    (_, start) => start + JSON.stringify({ title: "Tall graph", overview: "Start", layers, links }) + "</script>"));
  for (const [width, height] of [[1280, 800], [320, 568], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const port = document.querySelector("#port");
      return port.scrollWidth <= port.clientWidth + 1 && port.scrollHeight <= port.clientHeight + 1;
    }, null, { timeout: 2000 });
    assert.equal(await page.getAttribute("#fitAll", "aria-pressed"), "true");
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  assert.equal(await page.locator(".part small").first().textContent(), "service.ts");
  await page.locator(".part").last().click();
  assert.equal(await page.textContent("#symbol"), symbol);
  assert.equal(await page.textContent("#fit"), "100%");
  await page.click("#fitAll");
  await page.locator(".wire").first().click();
  assert.equal(await page.textContent("#symbol"), "Step 0 → " + symbol);
  await page.click("#plus");
  await page.click("#fitAll");
  assert(await page.locator("#port").evaluate(el => el.scrollHeight <= el.clientHeight + 1));
});

for (const problem of ["backward execution links", "duplicate links"]) {
  test("walkthrough rejects " + problem, async (t) => {
    const page = await browser.newPage({ offline: true });
    t.after(() => page.close());
    const html = require("node:fs").readFileSync(tourTemplate, "utf8");
    const error = page.waitForEvent("pageerror", { timeout: 2000 });
    await page.setContent(html.replace(/(<script type="application\/json" id="tour">)([\s\S]*?)<\/script>/,
      (_, start, payload) => {
        const data = JSON.parse(payload);
        const link = data.links[0];
        if (problem === "duplicate links") data.links.push(link);
        else [link.from, link.to] = [link.to, link.from];
        return start + JSON.stringify(data).replaceAll("<", "\\u003c") + "</script>";
      }));
    assert.match((await error).message, /Check flow order/);
  });
}

test("unmapped connections keep the current chapter and disclose missing evidence", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  const html = require("node:fs").readFileSync(tourTemplate, "utf8");
  await page.setContent(html.replace(/(<script type="application\/json" id="tour">)([\s\S]*?)<\/script>/,
    (_, start, payload) => {
      const data = JSON.parse(payload);
      data.steps = [{ name: "Intro" }, { name: "Build" }];
      return start + JSON.stringify(data).replaceAll("<", "\\u003c") + "</script>";
    }));
  await page.click("#next");
  await page.locator(".part").first().click();
  await page.locator(".wire").first().click();
  assert.match(await page.textContent("#note"), /Runtime verification unavailable/);
  await page.getByRole("button", { name: "Return to Build" }).click({ timeout: 2000 });
  assert.equal(await page.textContent("#title"), "Build");
});

test("a single chapter with an ID supports inspection without advancing past the end", async (t) => {
  const page = await browser.newPage({ offline: true });
  t.after(() => page.close());
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const html = require("node:fs").readFileSync(tourTemplate, "utf8");
  await page.setContent(html.replace('"layers":', '"steps":[{"id":"card","name":"Intro"}],"layers":'));
  assert.deepEqual(errors, []);
  assert.equal(await page.textContent("#title"), "Intro");
  assert.equal(await page.locator("path.active").count(), 0);
  assert(await page.isDisabled("#play"));
  assert(await page.isDisabled("#next"));
  await page.locator(".part").first().click();
  assert(await page.locator("path.active").count() > 0);
  await page.getByRole("button", { name: "Return to Intro" }).click({ timeout: 2000 });
  assert.equal(await page.textContent("#title"), "Intro");
  assert.deepEqual(errors, []);
});

test("manual zoom controls pause walkthrough playback and preserve the view", async (t) => {
  const page = await browser.newPage({ offline: true, viewport: { width: 360, height: 740 } });
  t.after(() => page.close());
  await page.clock.install();
  await page.goto(pathToFileURL(tourTemplate).href);
  await page.click("#next");
  for (const control of ["#plus", "#minus", "#fit", "#fitAll"]) {
    await page.click("#play");
    await page.click(control, { timeout: 2000 });
    assert.match(await page.textContent("#play"), /Play tour/);
    const state = () => page.evaluate(() => ["#title", "#fit", "#fitAll"].map(selector => {
      const el = document.querySelector(selector);
      return [el.textContent, el.getAttribute("aria-pressed")];
    }));
    const before = await state();
    await page.clock.fastForward(15000);
    assert.deepEqual(await state(), before);
  }
});

test("the homepage and walkthrough guide open the same interactive example", async (t) => {
  const page = await openSite(t);
  const demo = new URL("walkthrough.html", home).href;
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(home);
    assert.equal(await page.locator(".hero-links a").last().evaluate(a => a.href), demo);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.goto(home + "#docs/walkthrough");
    await page.waitForSelector("#prose a[href='walkthrough.html']");
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.click("#prose a[href='walkthrough.html']");
    await page.waitForSelector("#scene button");
    assert.equal(page.url(), demo);
    assert.equal(JSON.parse(await page.textContent("#tour")).title, "Inside HStack");
  }
});

test("factory only reports results after inspection and keeps mobile controls reachable", async (t) => {
  const page = await openSite(t);
  for (const control of ["#seek", "#play", "#restart", "#speed"]) {
    assert((await page.locator(control).boundingBox()).height >= 44, control);
  }
  const verify = page.locator("#stations button").nth(3);
  await page.locator("#seek").fill("200");
  assert.equal(await verify.getAttribute("data-state"), "waiting");
  await page.locator("#seek").fill("630");
  assert.equal(await verify.getAttribute("data-state"), "working");
  await page.locator("#seek").fill("750");
  assert.equal(await verify.getAttribute("data-state"), "passed");
  await page.check("#failure");
  await page.locator("#seek").fill("460");
  assert.equal(await verify.getAttribute("data-state"), "failed");
  await page.locator("#seek").fill("550");
  assert.equal(await verify.getAttribute("data-state"), "waiting");
});

test("keyboard palette navigates to a skill and docs examples preserve copy text", async (t) => {
  const page = await openSite(t);
  await page.keyboard.press("Control+k");
  await page.fill("#jump-query", "verify change");
  await page.keyboard.press("Enter");
  await page.waitForURL(home + "#docs/catalog/skill-verify-change");
  await page.goto(home + "#docs/installation");
  const sample = page.locator(".sample pre").first();
  assert(await sample.locator("span").count());
  assert.equal((await sample.textContent()).trim(), "npx skills add h3mantD/hstack --list");
  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  assert.equal(await page.isVisible("#jump-menu"), false);
});

test("failed verification sends Build to repair, including via the canvas", async (t) => {
  const page = await openSite(t, "#workflows");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.check("#failure");
  for (const useCanvas of [false, true]) {
    await page.click("#restart");
    await page.click("#stations button:nth-child(4)");
    assert.match(await page.innerText("#phase"), /FAILED/);
    if (useCanvas) {
      const canvas = page.locator(".scene canvas");
      const { width, height } = await canvas.boundingBox();
      await canvas.click({ position: { x: width * 0.3, y: height / 2 } });
    } else {
      await page.click("#stations button:nth-child(2)");
    }
    assert.equal(await page.innerText("#operation"), "fix-bug");
    assert.match(await page.innerText("#phase"), /5 \/ 8/);
  }
});

test("browser history dismisses the command palette", async (t) => {
  const page = await openSite(t, "#skills");
  await page.click('nav a[href^="#docs"]');
  await page.click("#jump-open");
  await page.goBack();
  await page.waitForSelector("#jump-menu", { state: "hidden" });
  await page.click("#query");
  await page.keyboard.press("Control+k");
  await page.goForward();
  await page.waitForSelector("#jump-menu", { state: "hidden" });
  await page.click("#find-guide");
});

test("workflow links preserve recipes across tabs, reload and history", async (t) => {
  const page = await openSite(t, "#docs/workflows");
  const link = page.locator(".guide-path a", { hasText: "Bug fix" });
  const [other] = await Promise.all([
    page.context().waitForEvent("page"),
    link.click({ modifiers: ["ControlOrMeta"] }),
  ]);
  await other.waitForLoadState();
  assert.equal(await page.textContent("#workflow-title"), "Standard feature");
  assert.equal(await other.textContent("#workflow-title"), "Bug fix");
  await other.close();
  await link.click();
  await page.waitForURL(home + "#workflows/bug-fix");
  await page.reload();
  assert.equal(await page.textContent("#workflow-title"), "Bug fix");
  await chooseWorkflow(page, "Independent QA");
  await page.reload();
  assert.equal(await page.textContent("#workflow-title"), "Independent QA");
  await page.goBack();
  await page.waitForSelector("#docs");
  await page.goForward();
  await page.waitForSelector("#workflows");
  assert.equal(await page.textContent("#workflow-title"), "Independent QA");
});

test("palette and guide search prefer the exact skill over a workflow", async (t) => {
  const page = await openSite(t, "#docs/getting-started");
  const skill = "#docs/catalog/skill-refactor";
  await page.fill("#find-guide", "Refactor");
  assert.equal(await page.getAttribute("#pages a", "href"), skill);
  await page.keyboard.press("Control+k");
  await page.fill("#jump-query", "refactor");
  assert.equal(await page.getAttribute("#jump-results a", "href"), skill);
  await page.keyboard.press("Enter");
  await page.waitForURL(home + skill);
});

test("workflow navigation retains the active recipe and scrolls on a repeated link", async (t) => {
  const page = await openSite(t, "#workflows/bug-fix");
  const link = page.getByRole("navigation").getByText("Workflows");
  await link.click();
  assert.equal(page.url(), home + "#workflows/bug-fix");
  await page.waitForFunction(() => document.querySelector("#workflows").getBoundingClientRect().top < 40);
  await page.reload();
  assert.equal(await page.textContent("#workflow-title"), "Bug fix");
  await chooseWorkflow(page, "Independent QA");
  await page.click('nav a[href^="#docs"]');
  assert.equal(await link.getAttribute("href"), "#workflows/independent-qa");
  await page.keyboard.press("Control+k");
  await page.fill("#jump-query", "Workflow factory");
  await page.keyboard.press("Enter");
  await page.waitForURL(home + "#workflows/independent-qa");
  await page.reload();
  assert.equal(await page.textContent("#workflow-title"), "Independent QA");
});

test("same-hash Back and Forward dismiss the palette without restarting playback", async (t) => {
  const page = await openSite(t, "#workflows/bug-fix");
  // Create two history entries with the same URL through the recipe picker.
  await page.click('nav a[href="#skills"]');
  await chooseWorkflow(page, "Refactor");
  await chooseWorkflow(page, "Bug fix");
  await page.locator("#seek").fill("650");
  for (const direction of ["goBack", "goForward"]) {
    await page.keyboard.press("Control+k");
    await page.waitForSelector("#jump-menu");
    await page[direction]();
    await page.waitForSelector("#jump-menu", { state: "hidden" });
    assert.equal(page.url(), home + "#workflows/bug-fix");
    assert.equal(await page.inputValue("#seek"), "650");
  }
});

for (const width of [375, 1280]) {
  test(`homepage workflow link preserves the paused repair at ${width}px`, async (t) => {
    const page = await openSite(t);
    await page.setViewportSize({ width, height: 740 });
    await page.check("#failure");
    await page.locator("#seek").fill("525");
    await page.getByRole("navigation").getByText("Workflows").click();
    await page.waitForURL(home + "#workflows/standard-feature");
    await page.waitForFunction(
      () => document.querySelector("#workflows").getBoundingClientRect().top < 40,
    );
    assert.equal(await page.inputValue("#seek"), "525");
    assert.equal(await page.isChecked("#failure"), true);
    assert.equal(await page.innerText("#operation"), "fix-bug");
    assert.equal(await page.innerText("#phase"), "PAUSED · 5 / 8");

    await page.click("#restart");
    assert.equal(await page.inputValue("#seek"), "0");
    await page.locator("#seek").fill("525");
    await page.goto(home + "#workflows/bug-fix");
    await page.waitForFunction(() => document.querySelector("#workflow-title").textContent === "Bug fix");
    assert.equal(await page.isChecked("#failure"), false);
    assert.match(await page.innerText("#phase"), /1 \/ 4/);
  });
}

test("scrubbing every workflow renders intermediate frames and completion without errors", async (t) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  t.after(() => page.close());
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(home + "#workflows");
  const recipes = await page.locator("#filmstrip button").evaluateAll(buttons => buttons.map(b => b.title));
  assert.equal(recipes.length, 7);
  for (const recipe of recipes) {
    await chooseWorkflow(page, recipe);
    await page.locator("#seek").evaluate((seek) => {
      for (let value = 0; value <= 1000; value += 20) {
        seek.value = value;
        seek.dispatchEvent(new Event("input"));
      }
    });
    assert.match(await page.innerText("#phase"), /COMPLETE/, recipe);
    assert.deepEqual(errors, [], recipe);
  }
});

test("keyboard workflow links put the first station next in the tab order", async (t) => {
  const page = await openSite(t, "#docs/workflows");
  const recipeLink = '.guide-path a[href="#workflows/bug-fix"]';
  const repeatLink = 'nav a[href="#workflows/bug-fix"]';
  for (const selector of [recipeLink, repeatLink]) {
    await page.locator(selector).press("Enter");
    await page.waitForSelector("#workflows");
    assert.equal(await page.evaluate(() => document.activeElement.id), "workflow-title");
    await page.keyboard.press("Tab");
    assert(await page.locator("#stations button").first().evaluate(
      (button) => button === document.activeElement,
    ));
  }
});

test("filmstrip wraps, supports arrow keys and preserves paused progress on reselection", async (t) => {
  const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 375, height: 760 } });
  t.after(() => page.close());
  await page.goto(home + "#workflows");
  await page.click("#flow-prev");
  assert.equal(await page.textContent("#workflow-title"), "Independent QA");
  assert.equal(page.url(), home + "#workflows/independent-qa");
  await page.click("#flow-next");
  assert.equal(await page.textContent("#workflow-title"), "Standard feature");
  await chooseWorkflow(page, "Bug fix");
  await page.keyboard.press("ArrowRight");
  const active = page.locator('#filmstrip button[aria-pressed="true"]');
  assert.equal(await active.getAttribute("aria-label"), "Refactor");
  assert(await active.evaluate(button => button.matches(":focus")));
  assert.equal(await page.textContent("#play"), "Play");
  assert.equal(await page.locator(".scene").evaluate(el => el.getAnimations().length), 0);
  await page.locator("#seek").fill("635");
  await active.click();
  assert.equal(await page.inputValue("#seek"), "635");
  await page.locator("#seek").press("ArrowRight");
  assert.equal(await page.inputValue("#seek"), "636");
  assert.equal(await page.textContent("#workflow-title"), "Refactor");
});

test("filmstrip arrow wrap reveals the already selected thumbnail on mobile", async (t) => {
  const page = await openSite(t, "#workflows/independent-qa");
  const buttons = page.locator("#filmstrip button");
  for (const [start, key, target] of [
    [buttons.first(), "ArrowLeft", buttons.last()],
    [buttons.last(), "ArrowRight", buttons.first()],
  ]) {
    await target.click();
    await page.locator("#seek").fill("635");
    await start.press(key);
    assert(
      await target.evaluate((button) => {
        const strip = button.parentElement.getBoundingClientRect();
        const rect = button.getBoundingClientRect();
        return (
          button.matches(":focus") &&
          rect.left >= strip.left &&
          rect.right <= strip.right
        );
      }),
    );
    assert.equal(await page.inputValue("#seek"), "635");
  }
});

test("workflow changes respect manual pause and active playback", async (t) => {
  const page = await openSite(t, "#workflows/standard-feature");
  await page.click("#play");
  assert.equal(await page.textContent("#play"), "Play");
  await page.click("#flow-next");
  assert.equal(await page.textContent("#workflow-title"), "Bug fix");
  assert.equal(await page.textContent("#play"), "Play");
  assert.equal(await page.inputValue("#seek"), "0");
  await chooseWorkflow(page, "Refactor");
  assert.equal(await page.textContent("#play"), "Play");
  await page.click('.hero-links a[href="#docs/workflows"]');
  await page.click('.guide-path a[href="#workflows/independent-qa"]');
  await page.waitForSelector("#workflow-title:focus");
  assert.equal(await page.textContent("#play"), "Play");
  await page.click("#play");
  await page.click("#flow-next");
  assert.equal(await page.textContent("#play"), "Pause");
  await page.waitForFunction(
    () => Number(document.querySelector("#seek").value) > 0,
  );
});

test("filmstrip resize keeps focus visible without changing the selected workflow", async (t) => {
  const page = await openSite(t, "#workflows/independent-qa");
  await page.locator("#seek").fill("635");
  for (const inside of [true, false]) {
    await page.setViewportSize({ width: 812, height: 375 });
    const focus = inside ? "#filmstrip button:first-child" : "#add";
    await page.focus(focus);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    assert(
      await page.locator(focus).evaluate((el) => el === document.activeElement),
    );
    const visible = inside ? ":focus" : '[aria-pressed="true"]';
    assert(
      await page.locator("#filmstrip button" + visible).evaluate((button) => {
        const strip = button.parentElement.getBoundingClientRect();
        const rect = button.getBoundingClientRect();
        return rect.left >= strip.left && rect.right <= strip.right;
      }),
    );
    assert.equal(await page.textContent("#workflow-title"), "Independent QA");
    assert.equal(await page.inputValue("#seek"), "635");
  }
});
