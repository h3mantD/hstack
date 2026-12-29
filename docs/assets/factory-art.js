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
      const x = (Math.floor(t * 34 + 154) % 1020) - 215 + j * 52;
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
    return {
      reach,
      lift,
      x: Math.round(15 * lift),
      y: Math.round(22 * lift),
    };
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
    const c = {
      waiting: metal,
      working: purple,
      failed: pink,
      passed: aqua,
    }[status];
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
  // A far layer in negative Y leaves the production floor at its native coordinates.
  function annex(x, t, a, sign) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(sign, 1);
    R(-44, 64, 7, 76, shade);
    R(-42, 28, 2, 43, metal);
    light(-41, 28, a);
    wire(-40, 38, 28, 64, 15, shade);
    casing(-57, 60, 119, 85, shade, metal, edge);
    casing(-52, 65, 108, 73, deep, edge, metal);
    for (let j = 0; j < 3; j++) {
      const u = -48 + 34 * j;
      for (let k = 0; k < 6; k++) {
        const y = 68 + 11 * k;
        casing(u, y, 30, 10, edge, shade, deep);
        R(u + 4, y + 3, 2, 3, Math.sin(t * 3 + k + j) > 0 ? a : plum);
        R(u + 8, y + 3, 2, 3, metal);
        vents(u + 13, y + 2, 4);
      }
    }
    for (let j = 0; j < 2; j++) {
      const u = -18 + j * 44;
      casing(u - 19, 42, 38, 18, edge, shade, deep);
      for (let k = 0; k < 6; k++) {
        const h = 6 + Math.sin(t * 4 + k + j) * 4;
        R(u - 14 + k * 5, 56 - h, 3, h, k % 2 ? a : plum);
      }
    }
    for (let j = 0; j < 3; j++) {
      const u = 61 + j * 12;
      R(u, 83 + j * 14, 52, 4, shade);
      R(u, 83 + j * 14, 52, 1, metal);
      R(u + 49, 83 + j * 14, 4, 63 - j * 14, shade);
      R(u + 49, 83 + j * 14, 1, 63 - j * 14, metal);
      R(u + ((t * 24 + 18 * j) % 43), 84 + j * 14, 6, 1, a);
    }
    for (let j = 0; j < 2; j++) {
      const u = 67 + j * 19;
      casing(u, 126, 18, 19, plum, purple, edge);
      L(u + 2, 128, u + 15, 142, shade, 2);
      L(u + 2, 142, u + 15, 128, shade, 2);
      R(u + 5, 128, 7, 2, ice);
    }
    ctx.restore();
  }
  function night(t, id, a) {
    for (let k = 0; k < 114; k++) {
      const x = (k * 163 + id * 23) % 800,
        y = ((k * k * 13 + 31 * k) % 86) - 51;
      R(x, y, 1, 1, Math.sin(k + t * 1.6) > 0.72 ? ice : shade);
    }
    const mx = 598 - id * 59,
      my = -18;
    for (let y = -24; y <= 24; y++) {
      const w = Math.floor(Math.sqrt(576 - y * y));
      R(
        mx - w,
        my + y,
        w * 2 + 1,
        1,
        y < -13 ? pale : y < -4 ? ice : y < 7 ? a : plum,
      );
    }
    for (let k = 0; k < 6; k++)
      R(mx - 26, my + 3 + k * 4, 53, 1 + (k % 2), "black");
    for (let k = 0; k < 3; k++) {
      const x = ((t * (3 + k) + k * 267 + 440) % 930) - 84,
        y = -17 + k * 7;
      R(x, y, 76, 2, edge);
      R(x + 13, y - 2, 29, 2, shade);
      R(x + 21, y - 5, 15, 3, edge);
    }
    const meteor = (t + id + 1) % 7;
    if (meteor < 1.3) {
      const x = 85 + meteor * 140,
        y = -52 + meteor * 35;
      for (let k = 0; k < 7; k++)
        R(
          x - 6 * k,
          y - 1.5 * k,
          5,
          1,
          [pale, a, a, teal, shade, edge, deep][k],
        );
      star(x, y, a);
    }
    // Suspended power lines and a motorized cargo trolley.
    for (const m of [0, 800]) {
      const s = m ? -1 : 1;
      ctx.save();
      ctx.translate(m, 0);
      ctx.scale(s, 1);
      for (let k = 0; k < 8; k++) {
        L(0, -46 + k * 12, 14, -34 + k * 12, shade);
        L(14, -46 + k * 12, 0, -34 + k * 12, edge);
      }
      R(14, -48, 3, 109, shade);
      R(0, -48, 2, 106, metal);
      for (let k = 0; k < 3; k++) {
        const y = -42 + k * 14;
        R(0, y, 36, 3, shade);
        R(30, y - 3, 3, 4, metal);
        wire(31, y - 3, 248, y + 54, 18 + k * 4, "#393957");
        L(13, y + 10, 30, y + 2, shade);
      }
      light(15, -49, Math.sin(t * 3) > 0 ? pink : plum);
      ctx.restore();
    }
    const u = 0.48 + 0.44 * Math.sin(t * 0.38),
      gx = 31 + 217 * u,
      gy = -17 + 54 * u + 26 * 4 * u * (1 - u);
    R(gx - 1, gy, 2, 11, metal);
    disc(gx, gy, 3, shade);
    disc(gx, gy, 1, ice);
    casing(gx - 10, gy + 9, 21, 13, shade, metal, edge);
    R(gx - 8, gy + 12, 17, 4, deep);
    for (let k = 0; k < 4; k++) R(gx - 7 + k * 4, gy + 13, 3, 2, sun);
    R(gx - 8, gy + 18, 17, 1, a);
    // Courier drone with independent thrust and swaying payload.
    const dx = -32 + ((t * 21 + 316 + id * 83) % 864),
      dy = -31 + Math.sin(t * 1.8) * 4;
    ctx.save();
    ctx.translate(Math.round(dx), Math.round(dy));
    for (const s of [-1, 1]) {
      R(s * 12 - 1, -6, 3, 7, metal);
      R(s * 12 - 6, -7, 12, 1, shade);
      const r = 2 + Math.abs(Math.sin(t * 29)) * 5;
      R(s * 12 - r, -8, r * 2, 1, ice);
      R(s * 12 - 2, 1, 4, 2, a);
      for (let k = 0; k < 3; k++)
        R(s * 12 - 1, 4 + ((k * 3 + Math.floor(t * 11)) % 10), 1, 2, teal);
    }
    R(-13, -2, 27, 2, ice);
    casing(-8, -5, 17, 9, metal);
    R(-5, -3, 11, 4, deep);
    R(1, -2, 4, 2, a);
    const drift = Math.round(Math.sin(t * 2) * 2);
    for (let s of [-1, 1]) L(s * 6, 4, s * 4 + drift, 10, metal);
    casing(drift - 5, 10, 11, 8, sun, pale, plum);
    R(drift, 10, 2, 6, shade);
    ctx.restore();
  }
  function floorDetail(t, a) {
    for (let k = 0; k < 10; k++) {
      const x = k * 80;
      R(x, 181, 80, 9, deep);
      R(x, 182, 76, 2, shade);
      R(x + 8, 186, 61, 2, plum);
      for (const j of [5, 65]) {
        R(x + j, 181, 5, 9, metal);
        R(x + j + 1, 182, 2, 7, shade);
      }
      R(x + 12 + ((t * 29 + k * 16) % 46), 186, 6, 1, a);
      for (let j = 0; j < 4; j++) R(x + 22 + j * 9, 192, 6, 2, edge);
    }
  }
  function effects(machine, p, t, a, active, status) {
    for (const s of [-1, 1]) {
      const x = s * 56;
      R(x - 3, 139, 7, 7, edge);
      R(x - 2, 137, 5, 3, metal);
      light(x, 137, active ? a : status === "passed" ? teal : shade);
    }
    if (!active) return;
    if (machine === "arm" && p > 0.17 && p < 0.54) {
      const g = grip(p),
        y = 127 - g.y;
      for (let k = 0; k < 19; k++) {
        const f = (p * 10 + k * 0.347) % 1,
          x = g.x + (k % 2 ? 1 : -1) * (14 + (16 + (k % 7) * 3) * f);
        R(
          x,
          y - 22 * f + 34 * f * f - ((k * 3) % 8),
          (k % 3) + 1,
          2,
          f < 0.24 ? pale : f < 0.65 ? sun : pink,
        );
      }
      light(g.x + 14, y, pale);
    }
    if (machine === "bot") {
      for (let k = 0; k < 3; k++) {
        const f = (t * 0.65 + k / 3) % 1,
          x = 43 + f * 12,
          y = 108 - 58 * f;
        ctx.globalAlpha = Math.sin(f * Math.PI);
        R(x, y, 13, 16, plum);
        R(x + 1, y + 1, 11, 14, deep);
        for (let j = 0; j < 4; j++)
          R(x + 3, y + 4 + j * 2, 7 - j, 1, j === 0 ? a : ice);
        ctx.globalAlpha = 1;
      }
    }
    if (machine === "screen") {
      const y = 67 + Math.floor((t * 25) % 35);
      R(-38, y, 40, 1, teal);
      for (let k = 0; k < 8; k++)
        R(-36 + k * 8, 43, 5, 2, p * 15 > k ? a : shade);
    }
    if (machine === "scan" && p < 0.54) {
      for (let k = 0; k < 25; k++) {
        const f = (t * 0.7 + k * 0.41) % 1;
        R(-25 + k * 2, 127 - f * 44, 1, 2, k % 3 ? teal : a);
      }
    }
    if (machine === "rocket" && p > 0.22) {
      for (let k = 0; k < 33; k++) {
        const f = (k * 0.381 + t * 1.6) % 1;
        ctx.globalAlpha = (1 - f) * 0.7;
        disc(
          (k % 2 ? -1 : 1) * (8 + f * 48),
          139 - f * 12 - (k % 6),
          Math.floor(2 + f * 5),
          k % 3 ? metal : ice,
        );
      }
      ctx.globalAlpha = 1;
    }
    if (status === "passed" && machine !== "rocket") {
      const y = 21 - Math.round(3 * Math.sin(p * 14));
      disc(0, y, 9, deep);
      disc(0, y, 8, a);
      disc(0, y, 6, edge);
      L(-4, y, -1, y + 3, a, 2);
      L(-1, y + 3, 4, y - 3, a, 2);
      for (let j = 0; j < 8; j++) {
        const f = (p - 0.54) * 2.2;
        if (f < 0.86)
          R(
            Math.cos(j * 0.785) * (10 + 18 * f),
            y + Math.sin(j * 0.785) * (10 + 14 * f),
            2,
            2,
            j % 2 ? sun : a,
          );
      }
    }
  }
  const machines = { bot: robot, arm, screen, scan: scanner, rocket };
  return function renderFrame({
    id,
    tone,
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
    ctx.setTransform(1, 0, 0, 1, 0, 56);
    ctx.clearRect(0, -56, 800, 254);
    ctx.drawImage(sky, 0, 0);
    night(t, id, tone);
    for (let j = 0; j < 12; j++)
      star(
        21 + ((j * 227) % 750),
        13 + ((j * 17) % 55),
        Math.sin(t * 2 + j) > 0 ? purple : shade,
      );
    train(t);
    if (stations.length <= 2) {
      const offset = stations.length === 1 ? 155 : 64;
      annex(offset, t, tone, 1);
      annex(800 - offset, t, tone, -1);
    }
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
      effects(stations[j].machine, p, t, tone, j === i, stations[j].status);
      if (j === i && !finished && stations[j].status === "working") {
        const y = 13 + Math.round(Math.sin(t * 4) * 2);
        for (let a = 0; a < 5; a++) R(a - 5, y + a, 11 - a * 2, 1, tone);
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
    floorDetail(t, tone);
    return x;
  };
}
