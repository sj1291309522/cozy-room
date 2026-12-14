import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { catalog, flat } from "./layout.mjs";

export function loadModel(url: string) {
  return new GLTFLoader().loadAsync(url).then((g) => g.scene);
}
const cream = "#fff3db",
  oak = "#bd7342",
  dark = "#70402c",
  gold = "#ffc048",
  green = "#528456",
  pink = "#f58255";
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 24, 16);
const geometries = new Map<string, T.BufferGeometry>();
function cached(id: string, create: () => T.BufferGeometry) {
  if (!geometries.has(id)) geometries.set(id, create());
  return geometries.get(id)!;
}
const colors = new Map<string, T.MeshStandardMaterial>();
export function paint(c: string) {
  if (!colors.has(c))
    colors.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.83 }));
  return colors.get(c)!;
}
function tools(g: T.Group) {
  function mesh(
    geo: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
  ) {
    const m = new T.Mesh(geo, paint(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.025,
  ) {
    return r
      ? mesh(
          cached(
            [w, h, d, r].join(),
            () => new RoundedBoxGeometry(w, h, d, 2, r),
          ),
          c,
          x,
          y,
          z,
        )
      : mesh(cube, c, x, y, z, w, h, d);
  }
  function egg(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    return mesh(sphere, c, x, y, z, w, h, d);
  }
  function cyl(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
  ) {
    return mesh(
      cached("c" + r + "," + b, () => new T.CylinderGeometry(r, b, 1, 40)),
      c,
      x,
      y,
      z,
      1,
      h,
      1,
    );
  }
  function ring(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
  ) {
    const m = mesh(
      cached("r" + r + "," + t, () => new T.TorusGeometry(r, t, 8, 64)),
      c,
      x,
      y,
      z,
    );
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function sub(o: T.Group, x: number, y: number, z: number, s = 1) {
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    g.add(o);
    return o;
  }
  return { box, egg, cyl, ring, sub };
}
export function model(k: string, c = catalog[k].color) {
  const g = new T.Group(),
    { box: B, egg: E, cyl: C, ring: R, sub } = tools(g);
  const { w, d, cat, top } = catalog[k];
  const legs = (h: number) => {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        C(oak, a * (w / 2 - 0.14), h / 2, b * (d / 2 - 0.14), 0.072, h, 0.052);
  };
  if (k === "sofa" || k === "chair") {
    legs(0.32);
    B(c, 0, 0.366, 0, w - 0.05, 0.38, d, 0.16);
    B(c, 0, 0.88, -0.42, w, 1.12, 0.42, 0.2).rotation.x = -0.09;
    for (const a of [-1, 1]) {
      B(c, a * (w / 2 - 0.155), 0.648, 0.04, 0.31, 0.82, d - 0.08, 0.15);
      if (w > 2) B(c, a * 0.59, 0.684, 0.16, 1.18, 0.32, 0.91, 0.14);
    }
    if (w < 2) B(c, 0, 0.65, 0.15, 1.02, 0.29, 0.89, 0.14);
    for (const a of w > 2 ? [-1, 1] : [0]) {
      const p = B(
        a === 1 ? gold : cream,
        a * 0.85,
        1.085,
        -0.045,
        0.63,
        0.61,
        0.26,
        0.127,
      );
      p.rotation.set(-0.24, 0, -0.22 * a + 0.08);
      if (a !== 1)
        for (let j = -1; j <= 1; j++)
          B(
            "#f4b561",
            a * 0.85 + j * 0.147,
            1.08,
            0.088,
            0.047,
            0.44,
            0.018,
            0.008,
          ).rotation.set(-0.24, 0, -0.22 * a + 0.08);
    }
  } else if (k === "coffee") {
    C(c, 0, 0.55, 0, w / 2, 0.16).scale.z = d / w;
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        C(oak, a * 0.42, 0.25, b * 0.26, 0.079, 0.5, 0.056);
  } else if (k === "stool") {
    C(oak, 0, 0.18, 0, 0.32, 0.36);
    B(c, 0, 0.414, 0, 0.87, 0.364, 0.87, 0.175);
    R(cream, 0, 0.45, 0, 0.405, 0.012);
  } else if (k === "desk" || k === "bench" || k === "seat") {
    const h = top || 0.6;
    legs(h - 0.1);
    B(c, 0, h - 0.08, 0, w, 0.16, d, 0.07);
    if (k === "seat") {
      for (const a of [-1, 1]) B(oak, a * 0.32, 0.855, -0.34, 0.07, 0.68, 0.07);
      B(c, 0, 1.115, -0.34, 0.8, 0.34, 0.12, 0.06);
    }
  } else if (k === "bed") {
    legs(0.28);
    B(oak, 0, 0.36, 0, w, 0.32, d, 0.09);
    B(oak, 0, 0.844, -1.39, w, 1.27, 0.22, 0.106);
    B(cream, 0, 0.64, 0, w, 0.35, d - 0.1, 0.16);
    B(c, 0, 0.81, 0.49, w, 0.36, 2.01, 0.17);
    B(cream, 0, 0.957, -0.29, w, 0.134, 0.34, 0.065);
    for (const a of [-1, 1])
      B(cream, a * 0.499, 0.93, -0.92, 0.91, 0.31, 0.58, 0.15);
  } else if (k === "shelf") {
    B(c, 0, 1.16, -0.32, w, 2.12, 0.055);
    for (const a of [-1, 1]) B(c, a * 0.73, 1.11, 0, 0.1, 2.22, 0.7);
    for (let j = 0; j < 4; j++) {
      B(c, 0, 0.144 + j * 0.676, 0, w, 0.096, d);
      if (j < 3)
        for (let n = 0; n < 6; n++)
          B(
            [pink, cream, gold, green, "#88afc1"][(n + j) % 5],
            -0.55 + 0.18 * n,
            0.413 + 0.676 * j,
            0.033,
            0.16,
            0.44 + 0.09 * Math.sin(n * 3 + j),
            0.41,
          );
    }
  } else if (top) {
    legs(0.26);
    B(c, 0, top / 2 + 0.1, 0, w, top - 0.2, d, 0.054);
    const count = w > 1 ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const x = ((j - (count - 1) / 2) * w) / count;
      B("#eab57b", x, top / 2 + 0.1, d / 2, w / count - 0.06, top - 0.31, 0.04);
      for (let l = -4; l <= 4; l++)
        B(
          c,
          x + l * 0.064,
          top / 2 + 0.1,
          d / 2 + 0.023,
          0.023,
          top - 0.42,
          0.023,
          0,
        );
      E(dark, x, top / 2 + 0.2, d / 2 + 0.057, 0.045);
    }
  } else if (k === "rug") {
    C(c, 0, 0.018, 0, w / 2, 0.036);
    for (const r of [1.31, 1.49, 1.59, 1.68])
      R("#dfaa72", 0, 0.036, 0, r, 0.012);
    for (let j = 0; j < 32; j++) {
      let a = (j * Math.PI) / 16;
      E(
        "#e6b983",
        1.4 * Math.cos(a),
        0.037,
        1.4 * Math.sin(a),
        0.034,
        0.006,
        0.034,
      );
    }
  } else if (k === "mat") {
    B(c, 0, 0.02, 0, w, 0.04, d);
    for (let j = -4; j <= 4; j++)
      B(cream, j * 0.25, 0.042, 0, 0.05, 0.006, d, 0);
  } else if (k === "radio") {
    B(c, 0, 0.26, 0, 0.78, 0.52, 0.41, 0.086);
    E(cream, -0.136, 0.26, 0.207, 0.18, 0.18, 0.02);
    for (let j = -2; j <= 2; j++)
      B(oak, -0.136, 0.26 + 0.048 * j, 0.24, 0.013, 0.012, 0.012, 0);
    for (const y of [0.165, 0.35])
      E(cream, 0.21, y, 0.214, 0.065, 0.065, 0.043);
  } else if (k === "books") {
    for (let j = 0; j < 3; j++) {
      B(
        [c, pink, gold][j],
        0,
        0.053 + j * 0.106,
        0,
        0.55,
        0.106,
        0.37,
      ).rotation.y = j * 0.08;
      B(cream, 0, 0.053 + j * 0.106, 0.186, 0.49, 0.064, 0.012, 0);
    }
  } else if (k === "mug") {
    C(c, -0.03, 0.124, 0, 0.125, 0.248, 0.094);
    C(dark, -0.03, 0.25, 0, 0.106, 0.005);
    R(c, 0.089, 0.134, 0, 0.07, 0.018).rotation.x = 0;
  } else if (k === "vase") {
    E(c, 0, 0.21, 0, 0.19, 0.218, 0.19);
    C(c, 0, 0.4, 0, 0.079, 0.21);
  } else if (k === "bear") {
    E(c, 0, 0.21, 0, 0.2, 0.22, 0.19);
    E(c, 0, 0.497, 0, 0.237);
    for (const a of [-1, 1]) {
      E(c, a * 0.17, 0.654, 0, 0.095);
      E(dark, a * 0.09, 0.54, 0.213, 0.019);
      E(c, a * 0.15, 0.11, 0.11, 0.103);
    }
    E(cream, 0, 0.44, 0.21, 0.09, 0.07, 0.061);
    E(dark, 0, 0.46, 0.27, 0.024);
  } else if (k === "clock") {
    E(c, 0, 0.24, 0, 0.24, 0.24, 0.14);
    E(cream, 0, 0.24, 0.084, 0.193, 0.193, 0.073);
    B(dark, 0, 0.3, 0.157, 0.018, 0.12, 0.01);
    B(dark, 0.045, 0.24, 0.157, 0.105, 0.02, 0.01);
  } else if (cat === 2) {
    const big = w >= 1,
      s = big ? 1 : 0.43;
    C(c, 0, 0.305, 0, 0.378, 0.61, 0.284);
    R(c, 0, 0.59, 0, 0.365, 0.038);
    C(dark, 0, 0.615, 0, 0.33, 0.015);
    if (k === "cactus") {
      E(green, 0, 1.11, 0, 0.253, 0.6, 0.25);
      E(green, 0.26, 1.12, 0, 0.17, 0.28, 0.14);
      E(pink, 0, 1.73, 0, 0.104);
    } else
      for (let j = 0; j < (k === "sprout" ? 3 : 11); j++) {
        let a = j * 2.4,
          h = big ? 1.01 + j * 0.096 : 1 + j * 0.051,
          x = Math.sin(a) * 0.29,
          z = Math.cos(a) * 0.29;
        const stem = C("#53783e", x / 2, (h + 0.6) / 2, z / 2, 0.018, h - 0.6);
        stem.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          new T.Vector3(x, h - 0.6, z).normalize(),
        );
        stem.scale.y = Math.hypot(x, h - 0.6, z);
        if (k === "flowers") {
          E(j % 2 ? cream : gold, x, h, z, 0.163);
          E(pink, x, h, z + 0.138, 0.055);
        } else {
          const leaf = E(
            ["#518552", "#94b94f", "#367754", "#79a95c"][j % 4],
            x,
            h,
            z,
            k === "palm" ? 0.094 : 0.17,
            k === "palm" ? 0.52 : 0.342,
            0.087,
          );
          leaf.rotation.set(0, a, -0.91, "YXZ");
        }
      }
    if (!big) {
      let child = new T.Group();
      child.add(...g.children.slice());
      sub(child, 0, 0, 0, s);
    }
  } else if (cat === 3) {
    const h = k === "floor" ? 2.13 : k === "tall" ? 1.12 : 0.41;
    C(oak, 0, 0.047, 0, w * 0.37, 0.094);
    C(oak, 0, h / 2, 0, 0.037, h);
    if (k === "ball" || k === "lamp")
      E(c, 0, h - 0.033, 0, w / 2, k === "lamp" ? 0.164 : w / 2, w / 2);
    else C(c, 0, h, 0, w * 0.313, k === "tall" ? 1.57 : 0.544, w * 0.5);
    const light = new T.PointLight("#ffae49", 1.6, 3);
    light.position.y = h - 0.22;
    g.add(light);
  }
  return g;
}
export function room(wall: string, wood: string) {
  const g = new T.Group(),
    { box: B, cyl: C, egg: E, sub } = tools(g);
  B("#b97042", 0, -0.25, 0, 6.4, 0.43, 6.4, 0.12);
  B("#f0b574", 0, -0.103, 0, 6.36, 0.17, 6.36, 0.055);
  const hues = [1, 0.94, 1.09, 0.98, 1.04];
  for (let j = 0; j < 15; j++) {
    const cut = (j % 4) * 1.2 - 1.8;
    for (const [a, b] of [
      [-3.06, cut],
      [cut, 3.06],
    ])
      B(
        "#" +
          new T.Color(wood)
            .multiplyScalar(hues[(j + (a === cut ? 2 : 0)) % 5])
            .getHexString(),
        (a + b) / 2,
        -0.041,
        j * 0.408 - 2.856,
        b - a - 0.009,
        0.082,
        0.402,
        0.009,
      );
  }
  // Cutaway walls with rounded timber edging
  for (let j = 0; j < 2; j++) {
    const side = new T.Group(),
      { box } = tools(side);
    box(wall, 0, 1.817, -3.095, 6.39, 3.7, 0.19, 0.044);
    box("#fff1ce", 0, 0.144, -2.953, 6.07, 0.288, 0.099, 0.034);
    box("#e5a265", 0, 3.684, -3.095, 6.43, 0.102, 0.255, 0.045);
    box("#e3a565", 3.15, 1.81, -3.09, 0.114, 3.735, 0.245, 0.042);
    side.rotation.y = (j * Math.PI) / 2;
    g.add(side);
  }
  // Painted window, clouds, muntins and gathered curtains
  B(cream, -2.972, 2.212, 0, 0.1, 2.18, 2.72);
  const sky = B("#98d7ee", -2.908, 2.212, 0, 0.04, 1.949, 2.51);
  sky.name = "sky";
  for (const z of [-0.85, 0.63])
    for (let j = -1; j <= 1; j++)
      E(
        "#fffef3",
        -2.872,
        2.61 + (z > 0 ? 0.19 : 0),
        z + j * 0.177,
        0.042,
        j ? 0.105 : 0.185,
        0.177,
      );
  for (let j = 0; j < 10; j++)
    E(
      ["#90bf71", "#6ea365", "#bada80"][j % 3],
      -2.859,
      1.45,
      -1.088 + j * 0.243,
      0.052,
      0.236 + 0.16 * Math.sin(j),
      0.22,
    );
  for (const z of [-1.24, 0, 1.24])
    B(cream, -2.813, 2.215, z, 0.104, 2.05, 0.083);
  for (const y of [1.221, 2.214, 3.21])
    B(cream, -2.81, y, 0, 0.114, 0.092, 2.56);
  B("#d68f52", -2.79, 1.182, 0, 0.46, 0.122, 2.99);
  B(oak, -2.725, 3.369, 0, 0.07, 0.075, 3.35);
  for (const a of [-1, 1]) {
    E(oak, -2.725, 3.369, a * 1.681, 0.083);
    for (let j = 0; j < 4; j++)
      B(
        j % 2 ? "#ffbd64" : "#ffda87",
        -2.716 + 0.056 * (j % 2),
        2.268,
        (1.048 + j * 0.134) * a,
        0.167,
        2.135,
        0.188,
        0.08,
      );
  }
  // Landscape print
  B(oak, -0.431, 2.423, -2.941, 1.8, 1.45, 0.121);
  B(cream, -0.431, 2.423, -2.871, 1.684, 1.337, 0.041);
  E("#ff9341", -0.183, 2.681, -2.84, 0.228, 0.228, 0.022);
  for (const [x, y, c] of [
    [-0.69, 2.24, "#88a880"],
    [-0.134, 2.134, "#e89362"],
    [-0.72, 2.052, "#568978"],
  ] as const)
    E(c, x, y, -2.83 + (2.24 - y) * 0.24, 0.477, 0.234, 0.028);
  B(cream, -0.43, 1.879, -2.737, 1.56, 0.166, 0.02, 0);
  B("#e2a468", 1.93, 2.354, -2.779, 1.84, 0.115, 0.442);
  sub(model("leaf"), 2.424, 2.412, -2.753, 0.99);
  for (let j = 0; j < 4; j++)
    B(
      [pink, cream, "#77a8a1", gold][j],
      1.317 + 0.132 * j,
      2.66,
      -2.779,
      0.128,
      0.5 - 0.044 * j,
      0.293,
    );
  return g;
}
const cn = document.createElement("canvas");
cn.width = cn.height = 128;
const ctx = cn.getContext("2d")!,
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, "rgba(75,34,9,.54)");
grad.addColorStop(0.59, "rgba(87,45,15,.30)");
grad.addColorStop(1, "rgba(93,45,12,0)");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const shadowMat = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(cn),
  transparent: true,
  depthWrite: false,
});
export function shadow(w: number, d: number) {
  const m = new T.Mesh(
    cached("plane", () => new T.PlaneGeometry()),
    shadowMat,
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w * 1.57, d * 1.57, 1);
  return m;
}
export function thumbnails() {
  const gl = new T.WebGLRenderer({ alpha: true, antialias: true });
  gl.setSize(200, 160);
  const scene = new T.Scene(),
    sun = new T.DirectionalLight("#fff6e8", 2.3);
  sun.position.set(4, 8, 5);
  scene.add(sun, new T.HemisphereLight("#fff9f5", "#ffddce", 1.89));
  const imgs: Record<string, string> = {};
  for (const k of Object.keys(catalog)) {
    const m = model(k),
      bounds = new T.Box3().setFromObject(m),
      v = bounds.getSize(new T.Vector3());
    m.position.sub(bounds.getCenter(new T.Vector3()));
    scene.add(m);
    const s = Math.max(
      (v.x * 0.88 + v.z * 0.48) / 2.28,
      (v.y * 0.9 + v.z * 0.4 + v.x * 0.23) / 1.9,
    );
    const cam = new T.OrthographicCamera(-1.25 * s, 1.25 * s, s, -s, 0.01, 40);
    cam.position.set(4, flat(k) ? 10 : 4.2, 8);
    cam.lookAt(0, 0, 0);
    gl.render(scene, cam);
    imgs[k] = gl.domElement.toDataURL();
    scene.remove(m);
  }
  gl.dispose();
  gl.forceContextLoss();
  return imgs;
}
