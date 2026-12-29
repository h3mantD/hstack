function setupLibrary(workflowTitles, workflowHash, reduce) {
  const {
    pale,
    ice,
    metal,
    shade,
    edge,
    deep,
    aqua,
    teal,
    purple,
    plum,
    sun,
    pink,
  } = pixelPalette;
  // Hand-drawn 16-pixel category icons share the machines' palette.
  const symbols = {
    Context: [
      "................",
      "................",
      ".aaaaa..........",
      "awwwwwa.........",
      "awwwwwaaaaaaa...",
      "awwwwwwwwwwwwa..",
      "atttttttttttta..",
      "at..........ttt.",
      "at.aaaaaaaaaaaa.",
      "at.awwwwwwwwwwa.",
      "at.aaaaaaaaaaat.",
      "ataaaaaaaaaaaat.",
      "aaaaaaaaaaaaat..",
      "tttttttttttttt..",
    ],
    Planning: [
      "...s......s.....",
      "..psppppppspp...",
      "..swwwwwwwwwps..",
      "..swwwwwwwwwps..",
      "..saaaaaaaaaps..",
      "..swwwwwwwwwps..",
      "..swttwttttwps..",
      "..swwwwwwwwwps..",
      "..swttwttwwwps..",
      "..swwwwwwwwwps..",
      "..swttwttttwps..",
      "..swwwwwwwwwps..",
      "..spppppppppps..",
      "...ssssssssss...",
    ],
    Development: [
      "................",
      "..pppppppppppp..",
      ".pwwwwwwwwwwwwp.",
      ".pssssssssssssp.",
      ".psssassssasssp.",
      ".pssasstassassp.",
      ".psasssastssasp.",
      ".psasssassssasp.",
      ".pssassasssassp.",
      ".psssassssasssp.",
      ".pssssssssssssp.",
      ".pppppppppppppp.",
      "wwwwwsssssswwwww",
      "spppppppppppppps",
      "..ssssssssssss..",
    ],
    Quality: [
      "......aaaa......",
      "...aaawwwwaaa...",
      ".aawwwwwwwwwwaa.",
      ".awttttttttttwa.",
      ".awtttaaaaaatwa.",
      ".awtttaaaawttwa.",
      ".awtttaaawwttwa.",
      ".awtwttaawwttwa.",
      "..attwwwwtttta..",
      "..attwwwttttta..",
      "...attwttttta...",
      "....atttttta....",
      ".....atttta.....",
      "......atta......",
      ".......aa.......",
    ],
    Delivery: [
      "............ppp.",
      "..........ppwwp.",
      "........ppwwwwp.",
      ".......pwwwwwwp.",
      "......pwwwttwwp.",
      "...pppwwwtatawp.",
      "..ppwwwpwwttwp..",
      ".ppppwwwwwwwp...",
      "....pwwwwwwp....",
      "...pspwwwppp....",
      "..y.pspp..pp....",
      ".yy..pp...p.....",
      "yy.y.....p......",
      "..y.............",
    ],
    Collaboration: [
      "................",
      "..aaaaaaaaaa....",
      ".awwwwwwwwwwa...",
      ".awaawwwwwwwa...",
      ".awwwwwwwwwwa...",
      ".awwwpppppppppp.",
      ".awwwpwwwwwwwwp.",
      ".aaaapwwwwwwwwp.",
      "..aa.pwsswsswwp.",
      "..a..pwwwwwwwwp.",
      ".....pwwwwwwwwp.",
      ".....pppppppppp.",
      "...........ppp..",
      "............pp..",
    ],
    Improvement: [
      "................",
      "..........aaaaa.",
      "...........awwa.",
      "..........awawa.",
      ".........awa..a.",
      "...aa...awa.....",
      "..awwa.awa......",
      ".awa.awwa....pp.",
      "awa...aa.....pp.",
      ".a........pp.pp.",
      ".......pp.pp.pp.",
      "....pp.pp.pp.pp.",
      ".pp.pp.pp.pp.pp.",
      ".ss.ss.ss.ss.ss.",
    ],
  };
  function illustrate(card) {
    const original = card.querySelector(".top svg");
    if (!original) return;
    const rows = symbols[card.querySelector(".category-label").textContent];
    if (!rows) return;
    const tile = pixelIcon(rows);
    const skill = card.querySelector("[data-skill]").dataset.skill;
    const badge = skills.findIndex((item) => item.name === skill) + 1;
    // A six-pixel inventory number distinguishes tools from the same category.
    const paint = tile.getContext("2d");
    for (let bit = 0; bit < 6; bit++) {
      paint.fillStyle = badge & (1 << bit) ? sun : shade;
      paint.fillRect(bit * 2 + 2, 15, 1, 1);
    }
    // Use a dedicated tool silhouette for the most common operations.
    if (
      [
        "fix-bug",
        "diagnosing-bugs",
        "code-review",
        "verify-change",
        "verify-ui",
        "implement",
        "refactor",
        "prepare-pr",
        "tdd",
        "write-tests",
        "blast-radius",
      ].includes(skill)
    ) {
      const { R, L, disc } = pixelBrush(paint);
      paint.clearRect(0, 0, 16, 15);
      if (skill.includes("bug")) {
        for (const y of [4, 8, 12]) R(1, y, 14, 1, purple);
        disc(7, 8, 5, purple);
        R(7, 4, 1, 10, shade);
        R(4, 2, 7, 4, metal);
        R(5, 3, 1, 1, aqua);
        R(9, 3, 1, 1, aqua);
      } else if (skill === "code-review") {
        L(9, 9, 13, 13, purple, 3);
        disc(6, 6, 6, ice);
        disc(6, 6, 4, teal);
        L(3, 6, 6, 3, aqua);
      } else if (skill.startsWith("verify")) {
        disc(7, 7, 7, teal);
        L(3, 7, 6, 10, aqua, 2);
        L(6, 10, 11, 4, aqua, 2);
      } else if (skill === "blast-radius") {
        for (let j = 7; j > 0; j -= 2) {
          disc(7, 7, j, sun);
          disc(7, 7, j - 1, edge);
        }
        L(7, 7, 13, 1, aqua);
      } else if (skill === "tdd" || skill === "write-tests") {
        for (const x of [2, 9]) {
          R(x, 3, 5, 10, ice);
          R(x + 1, 6, 3, 6, x === 2 ? pink : aqua);
          R(x - 1, 2, 7, 2, purple);
        }
      } else if (skill === "prepare-pr") {
        L(4, 3, 4, 11, ice, 2);
        L(11, 3, 11, 7, ice, 2);
        L(11, 7, 4, 10, ice, 2);
        for (const [x, y] of [
          [4, 3],
          [4, 12],
          [11, 3],
        ])
          disc(x, y, 2, aqua);
      } else {
        L(2, 12, 11, 3, sun, 3);
        L(6, 1, 12, 7, ice, 3);
        R(4, 2, 4, 3, purple);
      }
    }
    original.replaceWith(tile);
  }
  function pixelIcon(rows) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 16;
    tile.setAttribute("aria-hidden", "true");
    const palette = { a: aqua, t: teal, w: pale, s: shade, p: purple, y: sun };
    const { R } = pixelBrush(tile.getContext("2d"));
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (palette[v]) R(x, y, 1, 1, palette[v]);
      }),
    );
    return tile;
  }
  const desk = $("#desk"),
    readerPen = desk.getContext("2d");
  const { R, L, disc, star, wire, casing, light } = pixelBrush(readerPen);
  const glyphs = [
    "Delivery",
    "Development",
    "Collaboration",
    "Context",
    "Improvement",
    "Planning",
    "Quality",
    "Planning",
  ];
  function decorateMenu() {
    for (const a of $("#pages").children) {
      const name = a.hash.split("/")[1];
      a.prepend(pixelIcon(symbols[glyphs[guideNames.indexOf(name)]]));
    }
  }
  new MutationObserver(decorateMenu).observe($("#pages"), { childList: true });
  decorateMenu();
  const deskTiles = glyphs.map((key) => pixelIcon(symbols[key]));
  function libraryScene(index, t) {
    const pen = readerPen;
    pen.clearRect(0, 0, 400, 88);
    const accent = [aqua, purple, sun][index % 3];
    for (let k = 0; k < 39; k++) {
      const x = (k * 173 + index * 23) % 400,
        y = 4 + ((k * 17) % 54);
      if (k % 8 === 0) star(x, y, shade);
      else R(x, y, 1, 1, metal);
    }
    function books(x, y, n) {
      for (let i = 0; i < n; i++) {
        const h = 12 + ((i * 7 + index * 3) % 12),
          c = [purple, teal, ice, plum, sun][(i + index) % 5];
        R(x, y - h, 5, h, c);
        R(x + 3, y - h, 2, h, shade);
        R(x, y - h + 3, 4, 1, pale);
        R(x, y - 3, 4, 1, edge);
        x += 6;
      }
    }
    for (const x of [9, 337]) {
      R(x, 18, 54, 58, edge);
      for (const y of [44, 74]) {
        books(x + 4, y, 8);
        casing(x - 3, y, 60, 5, shade, metal);
      }
      R(x, 16, 3, 58, metal);
      R(x + 51, 16, 3, 58, metal);
      R(x - 3, 15, 60, 3, ice);
    }
    wire(62, 20, 169, 18, 27, shade);
    wire(231, 17, 337, 19, 24, shade);
    for (let i = 0; i < 2; i++)
      for (let j = 1; j < 6; j++) {
        const x = 62 + 169 * i + 18 * j;
        light(x, 21 + Math.sin((j * Math.PI) / 6) * 25, j % 2 ? accent : sun);
      }
    casing(100, 44, 47, 28);
    R(104, 48, 38, 18, deep);
    for (let i = 0; i < 4; i++)
      R(
        108,
        51 + i * 4,
        7 + ((index * 7 + i * 11) % 22),
        2,
        i % 2 ? purple : aqua,
      );
    R(120, 72, 6, 4, metal);
    R(111, 75, 24, 2, ice);
    for (let j = 0; j < 3; j++) {
      R(249 + j * 2, 71 - j * 6, 30, 6, [teal, plum, sun][j]);
      R(252 + j * 2, 72 - j * 6, 27, 3, ice);
    }
    for (const x of [81, 308]) {
      for (let i = -2; i <= 2; i++)
        L(x, 65, x + i * 4, 51 + Math.abs(i) * 3, i % 2 ? teal : aqua, 3);
      casing(x - 7, 65, 17, 12, purple);
    }
    // The workbench changes with the topic of the guide.
    pen.save();
    pen.translate(200, 5);
    pen.scale(0.65, 0.65);
    R(-2, 14, 4, 20, metal);
    disc(0, 13, 5, teal);
    light(0, 12, accent);
    casing(-36, 26, 72, 49);
    for (const x of [-42, 32]) casing(x, 39, 11, 24, purple);
    casing(-29, 33, 58, 34, deep, metal);
    for (const x of [-15, 9]) R(x, 46, 6, t % 5 > 4.8 ? 2 : 10, accent);
    R(-4, 58, 8, 2, accent);
    casing(-22, 75, 44, 34);
    for (let i = -38; i <= 38; i++) {
      const y = 76 + Math.floor((38 - Math.abs(i)) * 0.22);
      R(i, y, 1, 28, plum);
      R(i, y + 2, 1, 23, i < 0 ? purple : ice);
      if (Math.abs(i) > 5 && Math.abs(i) < 32)
        for (let j = 7; j < 22; j += 5) R(i, y + j, 1, 2, shade);
    }
    for (let x of [-44, 30]) casing(x, 88, 14, 15);
    pen.restore();
    const guide = guideNames[index];
    if (guide !== "getting-started") {
      R(239, 48, 52, 29, "#000");
      const tile = deskTiles[index];
      pen.imageSmoothingEnabled = false;
      pen.drawImage(tile, 251, 49, 28, 28);
      if (guide === "installation") {
        R(107, 50, 32, 14, deep);
        L(110, 52, 114, 56, aqua);
        L(114, 56, 110, 60, aqua);
        R(117, 59, 7, 2, ice);
      } else if (guide === "workflows" || guide === "walkthrough") {
        for (let j = 0; j < 3; j++) {
          R(108 + j * 11, 53, 6, 6, accent);
          if (j < 2) R(114 + j * 11, 55, 5, 2, ice);
        }
      }
    }
    casing(0, 77, 400, 9, shade, metal, edge);
    for (let i = 0; i < 8; i++)
      R(154 + i * 12, 80, 8, 2, i === index ? accent : edge);
  }
  function readingProgress() {
    if ($("#docs").hidden) return;
    const distance =
      prose.getBoundingClientRect().bottom + scrollY - innerHeight;
    $("#reading").value =
      distance <= 0 ? 100 : Math.min(100, (scrollY / distance) * 100);
    $("#walker").style.left =
      "clamp(6px, " + $("#reading").value + "%, 100% - 6px)";
  }
  function decorateExamples(name) {
    for (const block of prose.querySelectorAll(
      ".sample code.language-bash:not([data-coloured])",
    )) {
      block.dataset.coloured = "true";
      const tokens = block.textContent.split(
        /(#[^\n]*|'[^'\n]*'|"[^"\n]*"|--?[\w-]+|\b(?:npx|git|npm|node|cd|mkdir|cp)\b)/g,
      );
      block.replaceChildren(
        ...tokens.map((text, i) => {
          if (i % 2 === 0) return text;
          const part = document.createElement("span");
          part.className = text.startsWith("#")
            ? "comment"
            : text.startsWith("-")
              ? "option"
              : "literal";
          part.textContent = text;
          return part;
        }),
      );
    }
    if (prose.querySelector(".guide-path")) return;
    const path = document.createElement("div");
    path.className = "guide-path";
    if (name === "installation") {
      for (const [step, anchor] of [
        ["1  Prepare", "prerequisites"],
        ["2  Install", "quick-start"],
        ["3  Verify", "verify-installation-and-onboard"],
      ]) {
        path.append(docLink(name, step, anchor));
      }
    } else if (name === "workflows") {
      for (const title of workflowTitles) {
        const launch = document.createElement("a");
        launch.href = workflowHash(title);
        launch.textContent = "▷ " + title;
        path.append(launch);
      }
    } else return;
    prose.querySelector("h1").after(path);
  }
  function styleGuide() {
    if ($("#docs").hidden) return;
    const name = prose.dataset.guide;
    $("#crumb").textContent = guides[name].title;
    for (const block of prose.querySelectorAll(".sample")) {
      block.dataset.lang =
        block.querySelector("code")?.className.replace("language-", "") ||
        "Example";
    }
    $("#section-jump")?.remove();
    const title = prose.querySelector("h1");
    if (!prose.querySelector(".category-jump") && prose.querySelector("h2")) {
      const jump = categoryJump(name, "section");
      jump.id = "section-jump";
      title.after(jump);
    }
    decorateExamples(name);
    libraryScene(guideNames.indexOf(name), 0);
    readingProgress();
  }
  window.addEventListener("hashchange", styleGuide);
  window.addEventListener("scroll", readingProgress, { passive: true });
  window.addEventListener("resize", readingProgress);
  styleGuide();
  setInterval(() => {
    if (
      !reduce.matches &&
      !document.hidden &&
      !$("#docs").hidden &&
      desk.getBoundingClientRect().bottom > 0
    )
      libraryScene(
        guideNames.indexOf(prose.dataset.guide),
        performance.now() / 1000,
      );
  }, 150);
  let page = 0;
  function paginate(n) {
    const cards = [...$("#cards").children],
      total = Math.ceil(cards.length / 9);
    cards.forEach(illustrate);
    page = Math.max(0, Math.min(n, total - 1));
    cards.forEach((el, i) => (el.hidden = Math.floor(i / 9) !== page));
    $(".paging").hidden = total < 2;
    $("#pages-count").textContent = page + 1 + " / " + total;
    $("#previous").disabled = page === 0;
    $("#next").disabled = page >= total - 1;
  }
  new MutationObserver(() => paginate(0)).observe($("#cards"), {
    childList: true,
  });
  for (const [id, offset] of [
    ["#previous", -1],
    ["#next", 1],
  ]) {
    $(id).onclick = () => {
      paginate(page + offset);
      $("#skills").scrollIntoView();
      $("#cards article:not([hidden]) a").focus({ preventScroll: true });
    };
  }
  paginate(0);
}
