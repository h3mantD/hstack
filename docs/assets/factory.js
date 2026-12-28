// This is a visual walkthrough. The only integration is the local install builder.
(() => {
  const steps = {
    plan: [
      "Plan",
      "plan-change",
      "Trace the affected code and decide how to test the change.",
      "Scoped plan and acceptance checks",
      "bot",
    ],
    build: [
      "Build",
      "implement",
      "Apply the approved plan and write tests for the new behavior.",
      "Patch and tests",
      "arm",
    ],
    fix: [
      "Fix",
      "fix-bug",
      "Reproduce the failure, isolate its cause and add a regression test.",
      "Fix and regression test",
      "arm",
    ],
    refactor: [
      "Refactor",
      "refactor",
      "Simplify the implementation while preserving its observable behavior.",
      "Behavior-preserving patch",
      "arm",
    ],
    review: [
      "Review",
      "code-review",
      "Inspect the diff for regressions, uncovered paths and unintended changes.",
      "Review findings addressed",
      "screen",
    ],
    verify: [
      "Verify",
      "verify-change",
      "Run the planned checks and compare the results with the acceptance criteria.",
      "Verification evidence",
      "scan",
    ],
    ship: [
      "PR draft",
      "prepare-pr",
      "Summarize the change, test evidence and remaining risks for a human reviewer.",
      "Draft ready for approval. Nothing published.",
      "rocket",
    ],
    scope: [
      "Scope",
      "refine-ticket",
      "Turn the UI request into testable interaction and layout requirements.",
      "Acceptance criteria",
      "bot",
    ],
    design: [
      "Design",
      "design-review",
      "Review the proposed layout, navigation and interaction states.",
      "Design feedback",
      "screen",
    ],
    ui: [
      "Test UI",
      "verify-ui",
      "Exercise the interface at desktop and mobile sizes and check keyboard navigation.",
      "Interaction and layout evidence",
      "scan",
    ],
    qa: [
      "Test",
      "qa-only",
      "Exercise the acceptance criteria independently without editing product code.",
      "QA findings",
      "screen",
    ],
    onboard: [
      "Explore",
      "onboard-repo",
      "Identify conventions and propose missing engineering context.",
      "Context for approval",
      "bot",
    ],
    model: [
      "Model",
      "domain-modeling",
      "Optionally map domain terms and boundaries with the team.",
      "Shared vocabulary",
      "screen",
    ],
    tour: [
      "Trace",
      "walkthrough",
      "Trace a request through the repository and inspect its evidence.",
      "Guided architecture graph",
      "screen",
    ],
    retry: [
      "Repair",
      "fix-bug",
      "The empty state failed its check. Reproduce it, fix the edge case and add a test.",
      "Revised patch for a fresh review",
      "arm",
    ],
  };
  const recipes = {
    "Standard feature": ["plan", "build", "review", "verify", "ship"],
    "Bug fix": ["fix", "review", "verify", "ship"],
    Refactor: ["plan", "refactor", "review", "verify"],
    "UI implementation": ["scope", "design", "build", "ui", "review"],
    "Repository onboarding": ["onboard", "model"],
    "Interactive walkthrough": ["tour"],
    "Independent QA": ["qa", "verify"],
  };
  const canvas = $("#workflows canvas"),
    ctx = canvas.getContext("2d");
  const recipe = $("#recipe"),
    fail = $("#failure"),
    play = $("#play");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let line, routeSteps, cursor, elapsed, running, finished, last, time;
  const duration = 4100;
  const current = () => routeSteps[cursor];
  const station = () =>
    line.indexOf(current() === "retry" ? "build" : current());
  const failed = () => fail.checked && cursor === 3 && current() === "verify";
  const position = (i) => ((i + 0.5) * canvas.width) / line.length;
  for (const name of Object.keys(recipes)) recipe.add(new Option(name, name));

  function loadFlow(autoplay) {
    line = recipes[recipe.value];
    fail.parentElement.hidden = line !== recipes["Standard feature"];
    if (fail.parentElement.hidden) fail.checked = false;
    routeSteps = fail.checked
      ? [...line.slice(0, 4), "retry", ...line.slice(2)]
      : line;
    $("#stations").replaceChildren();
    line.forEach((key, i) => {
      const button = document.createElement("button");
      button.textContent = steps[key][0];
      button.dataset.number = "0" + (i + 1);
      button.onclick = () => visit(i);
      $("#stations").append(button);
    });
    time = 0;
    jump(0, autoplay);
  }
  function visit(i) {
    // After repair, keep navigation on the second pass through review and verification.
    const repeated = fail.checked && cursor >= 4 && i >= 2;
    jump(repeated || line[i] === "ship" ? routeSteps.lastIndexOf(line[i]) : i);
  }
  function jump(index, autoplay = false) {
    cursor = index;
    elapsed = 0;
    finished = false;
    running = autoplay;
    last = performance.now();
    update();
  }
  function update() {
    const [, skill, action, result] = steps[current()];
    const state = finished
      ? "COMPLETE"
      : failed()
        ? "FAILED"
        : running
          ? "PLAYING"
          : "PAUSED";
    $("#phase").textContent =
      state + " · " + (cursor + 1) + " / " + routeSteps.length;
    $("#operation").textContent = skill;
    $("#task").textContent = action;
    $("#output").textContent = failed()
      ? "Failed check → Empty state missing. Return to Build."
      : "Output → " + result;
    $("#workflows").classList.toggle("failed", failed());
    play.classList.toggle("playing", running);
    play.textContent = finished ? "Replay" : running ? "Pause" : "Play";
    [...$("#stations").children].forEach((button, i) => {
      button.setAttribute("aria-current", i === station());
      button.classList.toggle("done", i < station() || finished);
    });
    draw();
  }
  recipe.onchange = fail.onchange = () => loadFlow(!reduce.matches);
  $("#restart").onclick = () => loadFlow(false);
  play.onclick = () => {
    if (finished) return loadFlow(true);
    running = !running;
    last = performance.now();
    update();
  };
  canvas.onclick = (event) => {
    const i = Math.floor((event.offsetX / canvas.clientWidth) * line.length);
    if (i < line.length) visit(i);
  };
  $("#add").onclick = () => {
    routeSteps.forEach((k) => selected.add(steps[k][1]));
    sync();
    openBuilder();
  };
  const pale = "#eef4ff",
    ice = "#bcc9eb",
    metal = "#7888b8",
    shade = "#444974",
    edge = "#161932",
    deep = "#080c1c",
    aqua = "#60ffd0",
    teal = "#208d89",
    purple = "#af96ff",
    plum = "#6954bc",
    sun = "#ffc066",
    pink = "#ff6383";
  let pen = ctx;
  const R = (x, y, w, h, c) => {
    pen.fillStyle = c;
    pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  function L(x, y, u, v, c, width = 1) {
    const n = Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v), 1));
    for (let a = 0; a <= n; a++)
      R(x + ((u - x) * a) / n, y + ((v - y) * a) / n, width, width, c);
  }
  function disc(x, y, r, c) {
    for (let j = -r; j <= r; j++) {
      const dx = Math.round(Math.sqrt(r * r - j * j));
      R(x - dx, y + j, 2 * dx + 1, 1, c);
    }
  }
  function star(x, y, c) {
    R(x - 2, y, 5, 1, c);
    R(x, y - 2, 1, 5, c);
    R(x, y, 1, 1, pale);
  }
  function wire(x, y, u, v, d, c) {
    for (let i = 0; i < u - x; i++) {
      const t = i / (u - x);
      R(x + i, y + (v - y) * t + d * 4 * t * (1 - t), 1, 2, c);
    }
  }
  function casing(x, y, w, h, c = ice, hi = pale, lo = shade) {
    R(x - 1, y + 1, w + 2, h - 2, deep);
    R(x + 1, y - 1, w - 2, h + 2, deep);
    R(x, y + 2, w, h - 4, c);
    R(x + 2, y, w - 4, h, c);
    R(x + 2, y, w - 4, 2, hi);
    R(x, y + 2, 2, h - 5, hi);
    R(x + 2, y + h - 3, w - 4, 3, lo);
    R(x + w - 4, y + 2, 4, h - 4, lo);
    R(x + w - 5, y + 3, 1, h - 7, metal);
    R(x + 2, y + h - 4, w - 7, 1, metal);
  }
  function stripes(x, y, n) {
    R(x, y, n * 6, 5, edge);
    for (let j = 0; j < n; j++) L(x + j * 6, y + 3, x + 3 + j * 6, y, sun, 2);
  }
  function vents(x, y, n) {
    for (let j = 0; j < n; j++) {
      R(x + j * 4, y, 2, 5, edge);
      R(x + 1 + j * 4, y, 1, 4, shade);
    }
  }
  function light(x, y, c) {
    pen.globalAlpha = 0.12;
    disc(x, y, 5, c);
    pen.globalAlpha = 0.3;
    disc(x, y, 3, c);
    pen.globalAlpha = 1;
    disc(x, y, 1, c);
    R(x, y, 1, 1, pale);
  }
  const sky = document.createElement("canvas");
  sky.width = 800;
  sky.height = 186;
  function skyline() {
    pen = sky.getContext("2d");
    let seed = 28;
    function rand(n) {
      seed = (seed * 16807) % 2147483647;
      return Math.floor((seed / 2147483647) * n);
    }
    for (let i = 0; i < 150; i++)
      R(rand(800), rand(111), 1, 1, [shade, metal, "#34304d"][rand(3)]);
    for (let layer = 0; layer < 3; layer++) {
      const base = ["#101126", "#191936", "#242749"][layer],
        side = ["#1c1c3e", "#262850", "#343967"][layer];
      for (let x = -4; x < 800;) {
        const w = 10 + rand(32),
          y =
            82 +
            layer * 20 +
            rand(34) -
            Math.floor(30 * Math.pow(Math.abs(x - 400) / 400, 3));
        R(x, y, w, 161 - y, base);
        R(x, y, 4, 161 - y, side);
        R(x, y, w, 1, side);
        R(x + 3, y - 5, w / 3, 5, side);
        if (rand(3) === 0) {
          R(x + 4, y - 24, 2, 24, base);
          R(x + 4, y - 24, 2, 2, pink);
        }
        for (let j = y + 5; j < 145; j += 5)
          for (let k = x + 6; k < x + w - 2; k += 5)
            R(
              k,
              j,
              2 + rand(2),
              2,
              rand(5) ? side : [plum, "#93655e", "#427089"][rand(3)],
            );
        x += w + rand(4);
      }
    }
    for (const x of [9, 156, 316, 474, 640, 781]) {
      const h = x === 9 || x === 781 ? 34 : 65 + rand(24);
      R(x, h, 3, 146 - h, shade);
      R(x + 1, h, 1, 145 - h, metal);
      R(x - 6, h + 4, 16, 2, metal);
      R(x - 4, h + 9, 12, 2, shade);
      wire(x, h + 5, x + 162, h + 4, 30, shade);
      wire(x, h + 10, x + 162, h + 7, 38, "#36375a");
      light(x + 1, h, pink);
    }
    for (const x of [126, 596]) {
      const y = x === 126 ? 52 : 66;
      for (let j = 0; j < 7; j++) {
        L(x, y + j * 12, x + 9, y + j * 12 + 12, shade);
        L(x + 9, y + j * 12, x, y + j * 12 + 12, shade);
      }
      R(x, y, 2, 88, shade);
      R(x + 9, y, 2, 88, shade);
      R(x - 21, y, 74, 3, shade);
      L(x - 21, y, x + 5, y - 16, shade);
      L(x + 5, y - 16, x + 51, y, shade);
      R(x + 38, y, 1, 20, metal);
      R(x + 36, y + 18, 5, 4, shade);
      light(x + 5, y - 16, pink);
    }
    for (let x = 0; x < 800; x += 16) {
      R(x, 128, 2, 16, metal);
      R(x, 128, 16, 1, shade);
      R(x, 134, 16, 1, shade);
    }
    R(0, 144, 800, 4, edge);
    pen = ctx;
  }
  skyline();
  function train(t) {
    for (let j = 0; j < 4; j++) {
      const x = (Math.floor(t * 34) % 1020) - 215 + j * 52;
      R(x, 112, 50, 12, "#444473");
      R(x + 2, 111, 46, 1, metal);
      R(x, 121, 50, 2, plum);
      for (let a = 3; a < 48; a += 6) R(x + a, 114, 4, 4, "#c79277");
      if (j === 3) light(x + 49, 120, sun);
    }
    R(0, 124, 800, 3, edge);
    R(0, 124, 800, 1, metal);
  }
  function gear(x, y, r, t) {
    for (let j = 0; j < 8; j++)
      R(
        x - 2 + Math.cos(j * 0.785 + t) * r,
        y - 2 + Math.sin(j * 0.785 + t) * r,
        5,
        5,
        metal,
      );
    disc(x, y, r, shade);
    disc(x, y, r - 2, edge);
    disc(x, y, 3, ice);
  }
  function conveyor(t) {
    R(0, 146, 800, 25, deep);
    R(0, 146, 800, 2, ice);
    R(0, 149, 800, 2, metal);
    for (let x = -12; x < 800; x += 16) {
      R(x + (Math.floor(t * 30) % 16), 147, 3, 4, edge);
      disc(x + 4, 158, 6, shade);
      disc(x + 4, 158, 5, edge);
      disc(x + 4, 158, 3, metal);
      R(x + 3 + Math.cos(t * 5) * 2, 157 + Math.sin(t * 5) * 2, 2, 2, pale);
    }
    R(0, 165, 800, 2, metal);
    R(0, 167, 800, 3, shade);
    for (let x = 6; x < 800; x += 40) {
      R(x, 170, 28, 4, edge);
      R(x + 2, 171, 19, 1, shade);
      R(x + 32, 170, 4, 5, metal);
      R(x + 33, 170, 2, 5, shade);
    }
    for (let j = 0; j < line.length; j++) {
      const x = position(j);
      casing(x - 34, 166, 68, 13, shade, metal, edge);
      vents(x - 29, 170, 3);
      vents(x + 18, 170, 3);
      R(x - 14, 169, 28, 6, deep);
      R(
        x - 12,
        171,
        24,
        2,
        j === station()
          ? failed()
            ? pink
            : aqua
          : j < station()
            ? purple
            : shade,
      );
    }
  }
  function robot(t, on) {
    for (let s of [-1, 1]) {
      casing(s * 14 - 7, 124, 15, 18, metal);
      casing(s * 15 - 10, 135, 21, 11, ice);
    }
    casing(-23, 93, 46, 36);
    casing(-17, 100, 34, 22, edge, shade, metal);
    R(-11, 105, 22, 3, teal);
    R(-11, 105, 12, 2, aqua);
    vents(-11, 112, 6);
    const wave = Math.sin(t * 4);
    for (const s of [-1, 1]) {
      const x = s * 31,
        y = 106 + (on ? wave * 5 * s : 0);
      casing(x - 6, y - 7, 14, 20, purple, pale, plum);
      casing(x - 5, y + 9, 11, 12, metal);
      R(x - 3, y + 16, 6, 6, edge);
    }
    ctx.save();
    ctx.translate(0, Math.round(2 * Math.sin(t * 3)));
    R(-2, 36, 4, 18, metal);
    disc(0, 35, 5, teal);
    light(0, 34, aqua);
    casing(-34, 49, 68, 48);
    R(-25, 53, 30, 2, pale);
    for (let s of [-1, 1]) {
      casing(s * 34 - 5, 63, 11, 23, plum, purple, shade);
      R(s * 35 - 1, 68, 2, 12, aqua);
    }
    casing(-28, 57, 56, 33, edge, metal, shade);
    R(-24, 61, 46, 23, "#05121e");
    L(-22, 67, -17, 62, shade, 2);
    L(-18, 67, -13, 62, shade);
    for (let x of [-13, 8]) {
      const blink = t % 4 > 3.78;
      R(x, 70, 6, blink ? 2 : 10, teal);
      R(x + 1, 69, 4, blink ? 2 : 9, aqua);
    }
    R(-3, 79, 6, 2, aqua);
    R(-5, 77, 2, 2, aqua);
    R(3, 77, 2, 2, aqua);
    R(-18, 90, 36, 2, metal);
    ctx.restore();
  }
  function arm(t, on) {
    const f = on ? Math.sin(t * 3) : 0;
    const ax = -14 + 6 * f,
      ay = 57 + 7 * f,
      bx = 24 + 7 * f,
      by = 76 + 10 * f;
    wire(-34, 110, ax, ay, 24, deep);
    wire(ax, ay, bx, by, -24, metal);
    for (const [x, y, u, v] of [
      [-33, 120, ax, ay],
      [ax, ay, bx, by],
    ]) {
      for (const [size, col] of [
        [22, deep],
        [19, plum],
        [15, purple],
        [10, "#d6c9ff"],
        [6, purple],
      ]) {
        L(x - size / 2, y - size / 2, u - size / 2, v - size / 2, col, size);
      }
      L(x - 1, y + 2, u - 1, v + 2, plum, 3);
    }
    L(-46, 119, ax - 14, ay + 8, edge, 6);
    L(-45, 118, ax - 13, ay + 8, ice, 3);
    for (const [x, y] of [
      [-33, 120],
      [ax, ay],
      [bx, by],
    ]) {
      [deep, metal, ice, shade, edge, aqua].forEach((c, j) =>
        disc(x, y, [13, 11, 9, 7, 5, 2][j], c),
      );
    }
    casing(-55, 127, 46, 19, metal);
    stripes(-50, 135, 6);
    casing(bx - 6, by + 10, 13, 14, metal);
    casing(bx - 15, by + 20, 31, 9, ice);
    for (const s of [-1, 1]) {
      L(bx + s * 12, by + 27, bx + s * 8, by + 36, shade, 4);
      R(bx + s * 8, by + 35, 4, 3, sun);
    }
    if (on)
      for (let i = 0; i < 10; i++) {
        const d = (t * 2 + i * 0.1) % 1;
        R(
          bx - 5 - d * (9 + i * 2),
          by + 36 + 12 * d + Math.sin(i * 17) * 8,
          2,
          2,
          i % 2 ? sun : pale,
        );
      }
  }
  function screen(t, on) {
    wire(-40, 95, -21, 128, 18, plum);
    wire(8, 107, 51, 135, 19, teal);
    casing(-10, 111, 20, 25, metal);
    casing(-37, 134, 74, 12);
    casing(-48, 48, 96, 71, metal);
    casing(-43, 53, 85, 55, edge, shade, deep);
    R(-39, 57, 77, 47, "#0a1025");
    for (let j = 0; j < 3; j++) R(-36 + j * 5, 60, 3, 3, [pink, sun, aqua][j]);
    R(-36, 66, 70, 1, shade);
    R(-29, 69, 1, 32, shade);
    for (let j = 0; j < 7; j++) {
      R(-36, 70 + j * 5, 4, 2, metal);
      const w = 7 + ((j * 13 + Math.floor(on ? t * 5 : 0)) % 23);
      R(-25 + (j % 3) * 4, 70 + j * 5, w, 2, [purple, aqua, sun][j % 3]);
      R(-22 + (j % 3) * 4 + w, 70 + j * 5, 9, 2, shade);
    }
    light(33, 112, aqua);
    vents(-36, 110, 5);
    const x = 22 + (on ? Math.sin(t * 4) * 12 : 0);
    L(x + 8, 103, x + 22, 117, deep, 10);
    L(x + 10, 105, x + 22, 117, purple, 6);
    disc(x, 92, 19, deep);
    disc(x, 92, 17, ice);
    disc(x, 92, 14, teal);
    disc(x, 92, 12, "#123449");
    L(x - 7, 91, x - 2, 96, aqua, 2);
    L(x - 2, 96, x + 6, 86, aqua, 2);
    L(x - 9, 87, x - 5, 83, pale, 2);
    for (let k = 0; k < 12; k++) R(-30 + k * 5, 137, 3, 3, shade);
  }
  function scanner(t, on) {
    const c = on && failed() ? pink : aqua;
    R(-31, 75, 62, 71, deep);
    for (let j = 0; j < 8; j++) R(-31, 80 + j * 8, 62, 1, edge);
    for (const x of [-48, 30]) {
      casing(x, 66, 18, 80, metal);
      casing(x - 3, 127, 24, 19, shade, metal);
      R(x + 5, 79, 7, 44, edge);
      R(x + 7, 82, 3, 38, c);
      stripes(x, 136, 3);
    }
    casing(-53, 48, 106, 30);
    casing(-27, 53, 54, 19, edge, metal, deep);
    for (let j = 0; j < 6; j++)
      R(-21 + j * 8, 59, 5, 6, j < 4 || on ? c : teal);
    vents(-47, 59, 4);
    vents(31, 59, 4);
    const y = 81 + (on ? (t * 38) % 56 : 43);
    for (let j = 0; j < 8; j++) {
      ctx.globalAlpha = (8 - j) * 0.04;
      R(-30, y - j, 60, 2, c);
    }
    ctx.globalAlpha = 1;
    R(-31, y, 62, 2, c);
    if (on && failed()) {
      L(-10, 92, 9, 111, c, 4);
      L(9, 92, -10, 111, c, 4);
    } else {
      L(-13, 102, -5, 110, c, 4);
      L(-5, 110, 10, 91, c, 4);
    }
    casing(-13, 39, 26, 9, shade, metal);
    light(0, 40, c);
  }
  function rocket(t, on, p) {
    R(-50, 48, 5, 87, metal);
    R(-36, 48, 5, 87, shade);
    for (let i = 0; i < 6; i++) {
      L(-47, 48 + i * 14, -36, 62 + i * 14, metal, 2);
      L(-47, 62 + i * 14, -36, 48 + i * 14, shade, 2);
    }
    for (let i = 0; i < 3; i++) casing(-54, 48 + i * 32, 37, 8, shade, metal);
    light(-48, 44, pink);
    casing(-54, 134, 105, 12, metal);
    stripes(-47, 138, 15);
    const lift = on ? Math.max(0, p - 0.44) ** 2 * 530 : 0;
    if (lift > 5)
      for (let i = 0; i < 15; i++) {
        disc(
          Math.sin(i * 15) * Math.min(lift, 36),
          130 - ((i * 7) % 17),
          4 + (i % 6),
          i % 2 ? shade : metal,
        );
      }
    ctx.save();
    ctx.translate(0, -Math.round(lift));
    if (on && p > 0.25)
      for (let i = -10; i <= 10; i++)
        R(
          i,
          129,
          1,
          25 - 2 * Math.abs(i) + Math.sin(t * 20 + i) * 4,
          Math.abs(i) < 5 ? pale : sun,
        );
    for (let i = 0; i < 33; i++) {
      const r = Math.floor(i * 0.45);
      R(-r, 26 + i, r * 2 + 1, 1, i < 23 ? purple : pale);
      R(r * 0.45, 26 + i, r * 0.55 + 1, 1, i < 23 ? plum : metal);
    }
    R(-14, 58, 30, 57, ice);
    R(-13, 58, 18, 56, pale);
    R(10, 58, 6, 56, metal);
    R(-14, 61, 30, 5, plum);
    R(-13, 61, 18, 3, purple);
    disc(0, 81, 12, shade);
    disc(0, 81, 10, deep);
    disc(0, 81, 8, teal);
    L(-5, 81, 0, 76, aqua, 2);
    L(0, 84, 5, 79, ice);
    for (let s of [-1, 1]) {
      for (let i = 0; i < 24; i++)
        R(
          s * 14 + (s === 1 ? 0 : -Math.floor(i * 0.57)),
          95 + i,
          Math.floor(i * 0.57) + 1,
          1,
          s === 1 ? plum : purple,
        );
      R(s * 25 - 2, 116, 5, 9, metal);
    }
    casing(-15, 111, 31, 11, purple);
    casing(-11, 122, 22, 10, shade, metal);
    ctx.restore();
    if (lift > 10)
      for (let i = 0; i < 12; i++)
        star(
          Math.sin(i * 7) * 38,
          33 + ((i * 17 + t * 23) % 78),
          i % 2 ? sun : aqua,
        );
    if (finished) {
      L(-11, 79, -4, 86, aqua, 4);
      L(-4, 86, 12, 67, aqua, 4);
    }
  }
  const machines = { bot: robot, arm, screen, scan: scanner, rocket };
  const seek = $("#seek"),
    scene = $(".scene");
  function draw() {
    const p = elapsed / duration,
      t = time / 1000,
      i = station();
    ctx.clearRect(0, 0, 800, 186);
    ctx.drawImage(sky, 0, 0);
    for (let j = 0; j < 12; j++)
      star(
        21 + ((j * 227) % 750),
        13 + ((j * 17) % 55),
        Math.sin(t * 2 + j) > 0 ? purple : shade,
      );
    train(t);
    for (let j = 0; j < line.length; j++) {
      const x = position(j);
      ctx.save();
      ctx.translate(Math.round(x), 0);
      machines[steps[line[j]][4]](t, i === j, p);
      if (j === i && !finished) {
        const y = 13 + Math.round(Math.sin(t * 4) * 2);
        for (let a = 0; a < 5; a++)
          R(a - 5, y + a, 11 - a * 2, 1, failed() ? pink : aqua);
      }
      ctx.restore();
    }
    conveyor(t);
    const next = routeSteps[cursor + 1];
    const target = next === "retry" ? 1 : line.indexOf(next);
    const f = next ? Math.max(0, (p - 0.65) / 0.35) : 0;
    const x =
      position(i) + (position(target) - position(i)) * f * f * (3 - 2 * f);
    if (current() !== "ship" || p < 0.42) {
      const y = 124 - Math.round(Math.sin(f * Math.PI) * 3);
      if (f > 0)
        for (let j = 1; j <= 5; j++)
          R(
            x - Math.sign(target - i) * (16 + j * 5),
            y + 10,
            3,
            2,
            failed() ? pink : aqua,
          );
      casing(x - 14, y, 29, 22, failed() ? pink : sun, "#fff3bd", "#a64a42");
      R(x - 2, y, 5, 9, "#fff0cb");
      R(x - 10, y + 12, 9, 5, "#ffedca");
      R(x - 8, y + 13, 4, 1, edge);
      R(x - 8, y + 15, 6, 1, edge);
      R(x + 7, y + 13, 3, 4, shade);
    }
    const overflow = canvas.clientWidth - scene.clientWidth;
    scene.scrollLeft = Math.max(
      0,
      Math.min(
        overflow,
        (x * canvas.clientWidth) / 800 - scene.clientWidth / 2,
      ),
    );
    const progress = (cursor + p) / routeSteps.length;
    seek.value = Math.round(progress * 1000);
    seek.style.setProperty("--played", progress * 100 + "%");
    seek.setAttribute(
      "aria-valuetext",
      steps[current()][0] + " " + Math.round(progress * 100) + "%",
    );
  }
  seek.oninput = () => {
    const value = (Number(seek.value) * routeSteps.length) / 1000;
    running = false;
    cursor = Math.min(Math.floor(value), routeSteps.length - 1);
    elapsed = (value - cursor) * duration;
    finished = value === routeSteps.length;
    update();
  };
  window.addEventListener("resize", draw);
  function frame(now) {
    if (
      running &&
      !document.hidden &&
      !$("#home").hidden &&
      !dialog.open &&
      now - last >= 32
    ) {
      const dt = Math.min(100, now - last) * Number($("#speed").value);
      time += dt;
      elapsed += dt;
      if (elapsed >= duration) {
        if (cursor + 1 < routeSteps.length) {
          cursor++;
          elapsed = 0;
        } else {
          elapsed = duration;
          finished = true;
          running = false;
        }
        update();
      } else draw();
      last = now;
    }
    requestAnimationFrame(frame);
  }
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
    original.replaceWith(pixelIcon(rows));
  }
  function pixelIcon(rows) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 16;
    tile.setAttribute("aria-hidden", "true");
    const palette = { a: aqua, t: teal, w: pale, s: shade, p: purple, y: sun };
    pen = tile.getContext("2d");
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (palette[v]) R(x, y, 1, 1, palette[v]);
      }),
    );
    pen = ctx;
    return tile;
  }
  const desk = $("#desk"),
    readerPen = desk.getContext("2d");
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
  function libraryScene(index, t) {
    pen = readerPen;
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
    casing(0, 77, 400, 9, shade, metal, edge);
    for (let i = 0; i < 8; i++)
      R(154 + i * 12, 80, 8, 2, i === index ? accent : edge);
    pen = ctx;
  }
  function readingProgress() {
    if ($("#docs").hidden) return;
    const distance =
      prose.getBoundingClientRect().bottom + scrollY - innerHeight;
    $("#reading").value =
      distance <= 0 ? 100 : Math.min(100, (scrollY / distance) * 100);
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
    };
  }
  paginate(0);
  loadFlow(!reduce.matches);
  requestAnimationFrame(frame);
})();
