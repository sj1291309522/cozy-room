// Dimensions in room units. "top" denotes a usable horizontal surface.
/** @type {Record<string,any>} */
export const catalog = {};
function add(cat, rows) {
  for (const [key, name, w, d, color, top = 0, small = false] of rows)
    catalog[key] = { key, name, w, d, color, top, small, cat };
}
add(0, [
  ["sofa", "云朵沙发", 3, 1.26, "#91af87"],
  ["chair", "南瓜单椅", 1.32, 1.24, "#ed9366"],
  ["coffee", "橡木圆桌", 1.55, 1.12, "#e4a567", 0.63],
  ["cabinet", "藤编矮柜", 2.35, 0.86, "#ce894c", 1.04],
  ["bed", "奶油床", 2.15, 3, "#efa67e"],
  ["shelf", "小书架", 1.56, 0.7, "#ce8a52", 2.22],
  ["stool", "软绒凳", 0.87, 0.87, "#efb64e"],
  ["desk", "写字桌", 2.25, 1, "#d3935f", 1.08],
  ["side", "床头柜", 0.88, 0.8, "#e5ab75", 0.86],
  ["bench", "长凳", 1.74, 0.7, "#8eaab1"],
  ["seat", "木椅", 0.8, 0.85, "#a9bd84"],
  ["console", "长边柜", 2.7, 0.84, "#ad6946", 1.04],
]);
add(1, [
  ["rug", "奶油地毯", 3.45, 3.45, "#fff0cf"],
  ["mat", "条纹地垫", 2.4, 1.6, "#94b5af"],
  ["radio", "收音机", 0.78, 0.41, "#e58957", 0, true],
  ["books", "书本", 0.58, 0.4, "#63948b", 0, true],
  ["mug", "马克杯", 0.33, 0.32, "#fcfaf0", 0, true],
  ["vase", "陶瓷瓶", 0.38, 0.38, "#80a8ac", 0, true],
  ["bear", "小熊", 0.55, 0.5, "#c38b5d", 0, true],
  ["clock", "闹钟", 0.48, 0.28, "#df765a", 0, true],
]);
add(2, [
  ["tree", "橡皮树", 1, 1, "#d48051"],
  ["palm", "散尾葵", 1.1, 1.1, "#fff0d4"],
  ["leaf", "小绿植", 0.48, 0.48, "#e49966", 0, true],
  ["flowers", "小雏菊", 0.46, 0.46, "#fff3cd", 0, true],
  ["cactus", "仙人掌", 0.44, 0.44, "#f2af63", 0, true],
  ["sprout", "嫩芽", 0.39, 0.39, "#95bcb5", 0, true],
]);
add(3, [
  ["floor", "落地灯", 0.88, 0.88, "#ffcf74"],
  ["lamp", "蘑菇灯", 0.56, 0.56, "#ed8661", 0, true],
  ["ball", "月球灯", 0.48, 0.48, "#ffe5b3", 0, true],
  ["tall", "纸灯", 0.64, 0.64, "#fff3ce"],
]);
export const flat = (k) => ["rug", "mat"].includes(k);
export const size = (i) => {
  let { w, d } = catalog[i.k];
  return i.r % 2 ? [d, w] : [w, d];
};
export const item = (k, x, z, r = 0) => ({
  k,
  x,
  z,
  r,
  y: 0,
  c: catalog[k].color,
  id: crypto.randomUUID(),
});
export function place(i, list, snap = true) {
  const [w, d] = size(i),
    a = 3 - w / 2,
    b = 3 - d / 2;
  let { x, z } = i;
  if (snap) {
    if (Math.abs(x + a) < 0.16) x = -a;
    if (Math.abs(z + b) < 0.16) z = -b;
  }
  if (Math.abs(x) > a + 0.001 || Math.abs(z) > b + 0.001) return null;
  const overlaps = list.filter((o) => {
    if (o.id === i.id || flat(o.k) !== flat(i.k)) return false;
    const [u, v] = size(o);
    return (
      Math.abs(x - o.x) < (w + u) / 2 - 0.001 &&
      Math.abs(z - o.z) < (d + v) / 2 - 0.001
    );
  });
  let y = 0;
  if (overlaps.length) {
    const o = overlaps[0],
      [u, v] = size(o);
    if (
      overlaps.length > 1 ||
      !catalog[i.k].small ||
      !catalog[o.k].top ||
      Math.abs(x - o.x) > (u - w) / 2 + 0.001 ||
      Math.abs(z - o.z) > (v - d) / 2 + 0.001
    )
      return null;
    if (
      o.k === "coffee" &&
      ((x - o.x) / (u / 2)) ** 2 + ((z - o.z) / (v / 2)) ** 2 > 0.5
    )
      return null;
    y = catalog[o.k].top;
  }
  return { ...i, x, z, y };
}
export function settle(list) {
  const out = [];
  for (const i of [...list].sort(
    (a, b) => Number(catalog[a.k].small) - Number(catalog[b.k].small),
  )) {
    const p = place(i, out, false);
    if (!p) return null;
    out.push(p);
  }
  return out;
}
export function change(list, i) {
  const old = list.find((o) => o.id === i.id);
  const next = list.map((o) => {
    if (o.id === i.id) return i;
    if (!old || !catalog[old.k].top || !o.y) return o;
    const [u, v] = size(old);
    let x = o.x - old.x,
      z = o.z - old.z;
    if (Math.abs(x) > u / 2 || Math.abs(z) > v / 2) return o;
    const turns = (i.r - old.r + 4) % 4;
    for (let n = 0; n < turns; n++) [x, z] = [z, -x];
    return { ...o, x: i.x + x, z: i.z + z, r: (o.r + turns) % 4 };
  });
  return settle(next);
}
export function free(i, list) {
  for (let n = 0; n <= 30; n++)
    for (let a = -n; a <= n; a++)
      for (let b = -n; b <= n; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== n) continue;
        const p = place({ ...i, x: i.x + a * 0.2, z: i.z + b * 0.2 }, list);
        if (p) return p;
      }
  return null;
}
export const titles = ["休闲客厅", "温馨卧室", "独居工作室"];
export function template(t = 0) {
  const rooms = [
    [
      ["rug", 0, 0.48],
      ["sofa", 0.18, -2.28],
      ["chair", -1.96, 1.34, 1],
      ["coffee", 0, 0.12],
      ["mug", 0.29, 0.13],
      ["books", -0.29, 0.08],
      ["cabinet", -2.51, -0.84, 1],
      ["radio", -2.49, -0.96, 1],
      ["flowers", -2.52, -0.14],
      ["floor", -2.2, -2.49],
      ["tree", 2.33, -1.92],
      ["stool", 1.88, 0.58],
    ],
    [
      ["mat", 0.15, 1.4],
      ["bed", 0.2, -1.46],
      ["side", 1.87, -2.46],
      ["lamp", 1.87, -2.46],
      ["tree", -2.23, -2.15],
      ["cabinet", -2.51, 0.11, 1],
      ["bear", -2.51, 0.11, 1],
      ["bench", 0.15, 0.61],
      ["palm", 2.23, 1.96],
    ],
    [
      ["rug", 0, 0],
      ["desk", 0, -2.43],
      ["books", -0.66, -2.43],
      ["lamp", 0.7, -2.4],
      ["seat", 0, -1.22, 2],
      ["shelf", 2.46, -1.75, 3],
      ["chair", -2, 1.65, 1],
      ["side", -0.64, 1.6],
      ["mug", -0.64, 1.6],
      ["palm", -2.35, -1.9],
      ["tall", 2.24, 1.73],
    ],
  ];
  const items = settle(rooms[t].map((args) => item(...args)));
  if (!items) throw Error("Invalid template");
  return {
    items,
    t,
    wall: ["#ffe1af", "#efc7b4", "#c6d5ba"][t],
    wood: "#e6ae76",
    time: 1,
    power: 1,
  };
}
