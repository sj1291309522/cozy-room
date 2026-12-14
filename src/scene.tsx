import React, { useMemo, useEffect, useRef } from "react";
import { useThree, useFrame, Canvas } from "@react-three/fiber";
import * as T from "three";
import { room, model, shadow, paint } from "./models";
import { place, change, size, flat } from "./layout.mjs";
import { type Item, useRoom, get, set, commit, toast, data } from "./store";
const start = () => ({ angle: 0.78, pitch: 0.535, zoom: 1 });
let view = start();
export const reset = () => {
  view = start();
};
export const zoom = (v: number) => {
  view.zoom = T.MathUtils.clamp(view.zoom * v, 0.58, 2.7);
};
export let capture = () => {};
const moods = [
  ["#fff8ec", "#fff2cc", "#a7daea", 1.86, 1.55],
  ["#fffaf0", "#fff1dc", "#8ad3f6", 1.95, 2.05],
  ["#ffdfce", "#ffab61", "#ffb394", 1.37, 1.88],
  ["#93abff", "#e6c8ff", "#425591", 0.69, 0.31],
] as const;
function Piece({ i }: { i: Item }) {
  const obj = useMemo(() => model(i.k, i.c), [i.k, i.c]),
    { w, d } = data[i.k];
  const sh = useMemo(() => shadow(w, d), [w, d]);
  const ref = useRef<T.Group>(null!),
    age = useRef(0);
  useFrame((_, dt) => {
    if (age.current < 1) {
      age.current = Math.min(1, age.current + dt * 3);
      ref.current.scale.setScalar(
        1 - 0.6 * Math.exp(-6 * age.current) * Math.cos(10 * age.current),
      );
    }
  });
  return (
    <group
      ref={ref}
      userData={{ uid: i.id }}
      position={[i.x, i.y || (flat(i.k) ? -0.034 : 0), i.z]}
      rotation-y={(i.r * Math.PI) / 2}
      dispose={null}
    >
      <primitive object={obj} />
      {!flat(i.k) && (
        <primitive object={sh} position-y={0.012} raycast={() => null} />
      )}
    </group>
  );
}
function World() {
  const { gl, scene, camera: cam, size: viewport } = useThree(),
    camera = cam as T.OrthographicCamera;
  const { items, wall, wood, time, power } = useRoom((s) => s.room);
  const base = useMemo(() => room(wall, wood), [wall, wood]);
  const shade = useMemo(() => shadow(6.5, 6.5), []);
  const sun = useRef<T.DirectionalLight>(null!),
    hemi = useRef<T.HemisphereLight>(null!),
    group = useRef<T.Group>(null!);
  const marker = useMemo(
    () => new T.Box3Helper(new T.Box3(), new T.Color("#ff743f")),
    [],
  );
  const hover = useRef(""),
    drag = useRef<any>(null);
  const sky = useMemo(() => {
    const m = base.getObjectByName("sky") as T.Mesh;
    m.material = paint("#98d7ee").clone();
    return m.material as T.MeshStandardMaterial;
  }, [base]);
  function fit(w: number, h: number) {
    const v = view,
      r = 16 * Math.cos(v.pitch);
    camera.position.set(
      Math.sin(v.angle) * r,
      1.61 + 16 * Math.sin(v.pitch),
      Math.cos(v.angle) * r,
    );
    camera.lookAt(0, 1.61, 0);
    camera.zoom = Math.min(w / 9.85, h / 8.95) * v.zoom;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  useFrame((_, dt) => {
    fit(viewport.width, viewport.height);
    const [a, b, c, l, q] = moods[time],
      f = 1 - Math.exp(-6 * dt);
    hemi.current.color.lerp(new T.Color(a), f);
    sun.current.color.lerp(new T.Color(b), f);
    sky.color.lerp(new T.Color(c), f);
    hemi.current.intensity += (l * power - hemi.current.intensity) * f;
    sun.current.intensity += (q * power - sun.current.intensity) * f;
    const d = drag.current;
    let mark: T.Object3D | undefined;
    for (const p of group.current.children) {
      const id = p.userData.uid;
      if (id === (d?.id || hover.current || get().sel)) mark = p;
    }
    marker.visible = !!mark;
    if (mark) {
      marker.box.setFromObject(mark);
      marker.box.expandByScalar(0.026);
      (marker.material as T.LineBasicMaterial).color.set(
        d?.bad ? "#fa2626" : hover.current && !d?.id ? "#fff3c5" : "#ff8749",
      );
    }
  });
  useEffect(() => {
    capture = () => {
      const w = gl.domElement.width,
        h = gl.domElement.height,
        p = gl.getPixelRatio(),
        show = marker.visible;
      try {
        marker.visible = false;
        gl.setPixelRatio(1);
        gl.setSize(2048, 2048, false);
        fit(2048, 2048);
        gl.render(scene, camera);
        const c = document.createElement("canvas");
        c.width = c.height = 2048;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#faf3e7";
        ctx.fillRect(0, 0, 2048, 2048);
        ctx.drawImage(gl.domElement, 0, 0);
        const link = document.createElement("a");
        link.download = "Cozy-Room.png";
        link.href = c.toDataURL();
        link.click();
        toast("已导出 2048 × 2048 图片");
      } finally {
        gl.setPixelRatio(p);
        gl.setSize(w / p, h / p, false);
        marker.visible = show;
        fit(viewport.width, viewport.height);
      }
    };
  }, [viewport]);
  useEffect(() => {
    const el = gl.domElement,
      ray = new T.Raycaster(),
      plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    function point(e: PointerEvent) {
      const r = el.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        ),
        camera,
      );
      return ray.ray.intersectPlane(plane, new T.Vector3())!;
    }
    function hit() {
      let obj: T.Object3D | null = ray.intersectObjects(
        group.current.children,
        true,
      )[0]?.object;
      while (obj && !obj.userData.uid) obj = obj.parent;
      return obj?.userData.uid || "";
    }
    const touches = new Map<number, T.Vector2>();
    let dist = 0;
    function down(e: PointerEvent) {
      el.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
      if (touches.size > 1) {
        cancel();
        const [a, b] = [...touches.values()];
        dist = a.distanceTo(b);
        return;
      }
      const p = point(e),
        id = e.button === 0 ? hit() : "",
        o = get().room.items.find((i) => i.id === id);
      drag.current = { id, o, p, x: e.clientX, y: e.clientY, ...view };
      if (id) set({ sel: id });
    }
    const original = new Map<T.Mesh, T.Material>();
    function ghost(child: T.Object3D, bad: boolean) {
      child.traverse((m) => {
        if (
          !(m instanceof T.Mesh) ||
          !(m.material instanceof T.MeshStandardMaterial)
        )
          return;
        if (!original.has(m)) {
          original.set(m, m.material);
          m.material = m.material.clone();
          m.material.transparent = true;
          m.material.opacity = 0.66;
        }
        m.material.color.copy(
          (original.get(m) as T.MeshStandardMaterial).color,
        );
        if (bad) m.material.color.lerp(new T.Color("#ff3020"), 0.68);
      });
    }
    function move(e: PointerEvent) {
      if (touches.has(e.pointerId))
        touches.get(e.pointerId)!.set(e.clientX, e.clientY);
      if (touches.size > 1) {
        const [a, b] = [...touches.values()],
          n = a.distanceTo(b);
        if (dist) zoom(n / dist);
        dist = n;
        return;
      }
      const p = point(e),
        d = drag.current;
      if (!d) {
        hover.current = hit();
        el.style.cursor = hover.current ? "grab" : "move";
        return;
      }
      let dx = e.clientX - d.x,
        dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 4) return;
      d.moved = true;
      if (!d.o) {
        view.angle = d.angle - dx * 0.007;
        view.pitch = T.MathUtils.clamp(d.pitch + dy * 0.005, 0.22, 1.39);
        return;
      }
      const { items } = get().room;
      const raw = { ...d.o, x: d.o.x + p.x - d.p.x, z: d.o.z + p.z - d.p.z },
        pos = place(
          raw,
          items.filter((i) => !i.y || !data[d.o.k].top),
        );
      d.next = pos && change(items, pos);
      d.bad = !d.next;
      for (const child of group.current.children) {
        const i = (d.next || items).find(
          (o: Item) => o.id === child.userData.uid,
        );
        if (!i) continue;
        const v = d.bad && i.id === d.id ? raw : i;
        child.position.set(v.x, v.y || (flat(v.k) ? -0.034 : 0), v.z);
        if (i.id === d.id) ghost(child, d.bad);
      }
    }
    function cancel() {
      for (const [mesh, m] of original) {
        if (!Array.isArray(mesh.material)) mesh.material.dispose();
        mesh.material = m;
      }
      original.clear();
      for (const child of group.current.children) {
        const i = get().room.items.find((i) => i.id === child.userData.uid);
        if (i) {
          child.position.set(i.x, i.y || (flat(i.k) ? -0.034 : 0), i.z);
          child.scale.setScalar(1);
        }
      }
      drag.current = null;
      hover.current = "";
    }
    function up(e: PointerEvent) {
      touches.delete(e.pointerId);
      const d = drag.current;
      if (!d) return;
      cancel();
      if (d.next) commit({ items: d.next }, d.id);
      else if (d.bad) toast("无法放在这里，已回到原位");
      else if (!d.id && !d.moved) set({ sel: "" });
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * 0.001));
    };
    el.onpointerdown = down;
    el.onpointermove = move;
    el.onpointerup = up;
    el.onpointercancel = (e) => {
      touches.delete(e.pointerId);
      cancel();
    };
    el.onpointerleave = () => {
      hover.current = "";
    };
    el.oncontextmenu = (e) => e.preventDefault();
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  return (
    <>
      <hemisphereLight ref={hemi} args={["#fffaf0", "#ffdeca", 1.95]} />
      <directionalLight
        ref={sun}
        position={[4, 8, 5]}
        intensity={2}
        castShadow
        shadow-mapSize={viewport.width < 720 ? [768, 768] : [1536, 1536]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.019}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <primitive object={shade} position-y={-0.49} />
      <primitive object={base} />
      <group ref={group}>
        {items.map((i) => (
          <Piece key={i.id} i={i} />
        ))}
      </group>
      <primitive object={marker} />
    </>
  );
}
export default function Scene() {
  return (
    <Canvas
      orthographic
      shadows="soft"
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [8, 8, 8], near: 0.1, far: 80 }}
    >
      <World />
    </Canvas>
  );
}
