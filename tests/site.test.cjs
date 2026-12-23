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

test("theme survives reload, landmarks are named and samples accept keyboard focus", async (t) => {
  const page = await openSite(t, "#docs/installation");
  assert.equal(await page.getAttribute("#theme", "aria-pressed"), "true");
  await page.click("#theme");
  await page.reload();
  assert.equal(await page.getAttribute("#theme", "aria-pressed"), "false");
  await page.click("#theme");
  await page.reload();
  assert.equal(await page.getAttribute("#theme", "aria-pressed"), "true");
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
  for (const selector of ["#picked", "#custom", "dialog"]) {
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

test("search hints use the theme's muted color and tier badges adapt to it", async (t) => {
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
  await page.click("#theme");
  const light = await colors();
  for (const theme of [dark, light])
    assert.deepEqual(theme.hints, [theme.muted, theme.muted]);
  dark.badges.forEach((color, i) => assert.notEqual(color, light.badges[i]));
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
