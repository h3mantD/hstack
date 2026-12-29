const pixelPalette = {
  pale: "#eef4ff",
  ice: "#bcc9eb",
  metal: "#7888b8",
  shade: "#444974",
  edge: "#161932",
  deep: "#080c1c",
  aqua: "#60ffd0",
  teal: "#208d89",
  purple: "#af96ff",
  plum: "#6954bc",
  sun: "#ffc066",
  pink: "#ff6383",
};

function pixelBrush(pen) {
  const { ice, pale, shade, deep, metal, edge, sun } = pixelPalette;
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
  return { R, L, disc, star, wire, casing, stripes, vents, light };
}
