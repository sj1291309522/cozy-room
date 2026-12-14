import { create } from "zustand";
import { template, settle, catalog, free, item, change } from "./layout.mjs";
export type Item = {
  k: string;
  x: number;
  y: number;
  z: number;
  id: string;
  r: number;
  c: string;
};
export type Room = {
  items: Item[];
  t: number;
  wall: string;
  wood: string;
  time: number;
  power: number;
};
export const data = catalog as Record<
  string,
  {
    name: string;
    w: number;
    d: number;
    color: string;
    cat: number;
    small: boolean;
    top: number;
  }
>;
const key = "cozy.v1";
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && [0, 1, 2, 3].includes(saved.time) && settle(saved.items))
      return saved;
  } catch {}
  return template();
}
type State = {
  room: Room;
  past: Room[];
  future: Room[];
  sel: string;
  msg: string;
};
export const useRoom = create<State>(() => ({
  room: restore(),
  past: [],
  future: [],
  sel: "",
  msg: "",
}));
export const set = useRoom.setState,
  get = useRoom.getState;
let timer: number;
export function toast(msg: string) {
  set({ msg });
  clearTimeout(timer);
  timer = window.setTimeout(() => set({ msg: "" }), 2100);
}
function save(room: Room) {
  try {
    localStorage.setItem(key, JSON.stringify(room));
  } catch {
    toast("浏览器无法保存，请检查存储权限");
  }
}
export function commit(patch: Partial<Room>, sel = get().sel) {
  const s = get(),
    room = { ...s.room, ...patch };
  set({ room, past: [...s.past.slice(-79), s.room], future: [], sel });
  save(room);
}
export function history(back = true) {
  const { room, past, future } = get(),
    next = (back ? past : future).at(-1);
  if (!next) return;
  set({
    room: next,
    past: back ? past.slice(0, -1) : [...past, room],
    future: back ? [...future, room] : future.slice(0, -1),
    sel: "",
  });
  save(next);
}
export function edit(action: string, k = "") {
  const {
      room: { items },
      sel,
    } = get(),
    o = items.find((i) => i.id === sel);
  if (action === "add" || action === "copy") {
    const i =
      action === "copy" && o
        ? { ...o, id: crypto.randomUUID() }
        : item(k, 0, 0);
    const p = free(i, items);
    if (p) commit({ items: [...items, p] }, p.id);
    else toast("没有足够空间，请先挪动或移除家具");
  } else if (o) {
    const next =
      action === "delete"
        ? settle(items.filter((i) => i.id !== sel))
        : change(
            items,
            action === "rotate"
              ? { ...o, r: (o.r + 1) % 4 }
              : { ...o, k, c: data[k].color },
          );
    if (next) commit({ items: next }, action === "delete" ? "" : sel);
    else toast("这里空间不足，试试其他位置");
  }
}
