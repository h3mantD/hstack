// Each frame returns the package position so the controller can follow it on small screens.
function createFactoryRenderer(canvas, resultAt) {
  const ctx = canvas.getContext("2d");
  const { R, L, disc, star, wire, casing, stripes, vents, light } =
    pixelBrush(ctx);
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
  const sky = document.createElement("canvas");
  sky.width = 800;
  sky.height = 186;
  function skyline() {
    const { R, L, wire, light } = pixelBrush(sky.getContext("2d"));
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
  function conveyor(t, count, position, active, rejected) {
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
    for (let j = 0; j < count; j++) {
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
        j === active ? (rejected ? pink : aqua) : j < active ? purple : shade,
      );
    }
  }
  function robot(t, on, p) {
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
    if (on) {
      R(-10, 105, Math.round(20 * Math.min(1, p / resultAt)), 2, aqua);
    }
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
      x += on ? Math.round(3 * Math.sin(p * Math.PI)) : 0;
      R(x, 70, 6, blink ? 2 : 10, teal);
      R(x + 1, 69, 4, blink ? 2 : 9, aqua);
    }
    R(-3, 79, 6, 2, aqua);
    R(-5, 77, 2, 2, aqua);
    R(3, 77, 2, 2, aqua);
    R(-18, 90, 36, 2, metal);
    ctx.restore();
  }
  function grip(p) {
    // Approach, lift and return the package before the belt moves.
    const reach = Math.min(1, p / 0.14, Math.max(0, (0.65 - p) / 0.11));
    const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.14) / 0.4)));
    return { reach, lift, x: Math.round(15 * lift), y: Math.round(22 * lift) };
  }
  function arm(t, on, p) {
    const { reach, lift: f, x, y } = grip(on ? p : 0);
    const ax = -14 + 6 * f,
      ay = 57 + 7 * f,
      bx = 24 * (1 - reach) + x,
      by = 75 + 12 * reach - y;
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
    if (on && f > 0.65)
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
  function screen(t, on, p, status) {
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
    if (status === "passed") {
      L(x - 7, 91, x - 2, 96, aqua, 2);
      L(x - 2, 96, x + 6, 86, aqua, 2);
    } else {
      for (let i = -1; i <= 1; i++) R(x + i * 5, 92, 3, 2, on ? aqua : metal);
    }
    L(x - 9, 87, x - 5, 83, pale, 2);
    for (let k = 0; k < 12; k++) R(-30 + k * 5, 137, 3, 3, shade);
  }
  function scanner(t, on, p, status) {
    const scanning = status === "working";
    const c = { waiting: metal, working: purple, failed: pink, passed: aqua }[
      status
    ];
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
    if (scanning) {
      const y = 81 + Math.sin((p / resultAt) * Math.PI) * 55;
      for (let j = 0; j < 8; j++) {
        ctx.globalAlpha = (8 - j) * 0.04;
        R(-30, y - j, 60, 2, c);
      }
      ctx.globalAlpha = 1;
      R(-31, y, 62, 2, c);
    }
    if (status === "failed") {
      L(-10, 92, 9, 111, c, 4);
      L(9, 92, -10, 111, c, 4);
    } else if (status === "passed") {
      L(-13, 102, -5, 110, c, 4);
      L(-5, 110, 10, 91, c, 4);
    }
    casing(-13, 39, 26, 9, shade, metal);
    light(0, 40, c);
  }
  function rocket(t, on, p, status) {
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
    const lift = on ? Math.max(0, p - 0.36) ** 2 * 510 : 0;
    if (lift > 30)
      for (let j = 0; j < 24; j++) {
        const r = (p - 0.58) * 115,
          angle = j * 2.4;
        R(
          Math.cos(angle) * r,
          63 + Math.sin(angle) * r,
          2,
          3,
          [sun, purple, aqua][j % 3],
        );
      }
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
    if (on && status === "passed") {
      L(-11, 79, -4, 86, aqua, 4);
      L(-4, 86, 12, 67, aqua, 4);
    }
  }
  const machines = { bot: robot, arm, screen, scan: scanner, rocket };
  return function renderFrame({
    stations,
    active: i,
    target,
    step,
    previousMachine,
    progress: p,
    seconds: t,
    finished,
  }) {
    const rejected = stations[i].status === "failed";
    const position = (j) => ((j + 0.5) * canvas.width) / stations.length;
    ctx.clearRect(0, 0, 800, 186);
    ctx.drawImage(sky, 0, 0);
    for (let j = 0; j < 12; j++)
      star(
        21 + ((j * 227) % 750),
        13 + ((j * 17) % 55),
        Math.sin(t * 2 + j) > 0 ? purple : shade,
      );
    train(t);
    for (const x of [124, 598]) {
      light(x + 7, x === 124 ? 36 : 50, Math.sin(3 * t) > 0 ? pink : shade);
      for (let j = 0; j < 5; j++) {
        const age = (t * 0.2 + j / 5) % 1;
        ctx.globalAlpha = 0.45 * (1 - age);
        disc(x + 20 * age, 107 - age * 71, Math.floor(2 + 6 * age), metal);
      }
      ctx.globalAlpha = 1;
    }
    for (let j = 0; j < stations.length; j++) {
      const x = position(j);
      ctx.save();
      ctx.translate(Math.round(x), 0);
      machines[stations[j].machine](t, i === j, p, stations[j].status);
      if (j === i && !finished) {
        const y = 13 + Math.round(Math.sin(t * 4) * 2);
        for (let a = 0; a < 5; a++)
          R(a - 5, y + a, 11 - a * 2, 1, rejected ? pink : aqua);
      }
      ctx.restore();
    }
    conveyor(t, stations.length, position, i, rejected);
    const machine = stations[i].machine;
    const f = target >= 0 ? Math.max(0, (p - 0.65) / 0.35) : 0;
    const hand = machine === "arm" ? grip(p) : { x: 0, y: 0 };
    const x =
      hand.x +
      position(i) +
      (position(target) - position(i)) * f * f * (3 - 2 * f);
    if (step !== "ship" || p < 0.42) {
      const y = 124 - hand.y - Math.round(Math.sin(f * Math.PI) * 3);
      if (f > 0)
        for (let j = 1; j <= 5; j++)
          R(
            x - Math.sign(target - i) * (16 + j * 5),
            y + 10,
            3,
            2,
            rejected ? pink : aqua,
          );
      const showPrevious = p < (machine === "scan" ? resultAt : 0.35);
      const kind = showPrevious ? previousMachine : machine;
      const broken = rejected || (step === "retry" && p < 0.35);
      const colour = broken
        ? pink
        : { bot: ice, arm: purple, screen: sun, scan: aqua }[kind] || sun;
      casing(x - 14, y, 29, 22, colour, pale, shade);
      if (broken) {
        L(x - 5, y + 5, x + 5, y + 15, deep, 2);
        L(x + 5, y + 5, x - 5, y + 15, deep, 2);
      } else if (kind === "scan") {
        L(x - 7, y + 10, x - 2, y + 15, deep, 2);
        L(x - 2, y + 15, x + 6, y + 5, deep, 2);
      } else if (kind === "arm") {
        gear(x, y + 10, 6, t);
      } else if (kind === "screen") {
        disc(x - 2, y + 9, 5, deep);
        disc(x - 2, y + 9, 3, colour);
        L(x + 1, y + 12, x + 6, y + 17, edge, 2);
      } else
        for (let k = 0; k < 3; k++)
          R(x - 8, y + 5 + 4 * k, 16 - 3 * k, 2, shade);
    }
    return x;
  };
}
