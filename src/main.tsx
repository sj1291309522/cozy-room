import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import {
  Sofa,
  Flower2,
  LampFloor,
  PaintRoller,
  ToyBrick,
  Undo2,
  Redo2,
  Camera,
  Sun,
  Plus,
  Minus,
  Scan,
  Maximize,
  Minimize,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  RotateCw,
  Copy,
  Trash2,
  Replace,
  Check,
  X,
  Palette,
  MousePointer2,
  HouseHeart,
  HelpCircle,
} from "lucide-react";
import Scene, { capture, reset, zoom } from "./scene";
import { useRoom, commit, edit, history, data, get, set, toast } from "./store";
import { titles, template } from "./layout.mjs";
import { thumbnails } from "./models";
import "@fontsource-variable/fredoka";
import "./style.css";
const tabs = ["家具", "装饰", "植物", "灯具", "装修"],
  icons = [Sofa, ToyBrick, Flower2, LampFloor, PaintRoller];
const colors = [
  "#fff0d0",
  "#ec9367",
  "#ebbb50",
  "#95b18b",
  "#83a9b6",
  "#d5adbd",
  "#b67a50",
  "#865241",
];
function App() {
  const { room, sel, past, future, msg } = useRoom(),
    o = room.items.find((i) => i.id === sel);
  const [cat, tab] = useState(0),
    [panel, open] = useState(""),
    [hide, hidden] = useState(false);
  const [pics, images] = useState<Record<string, string>>({});
  const strip = useRef<HTMLDivElement>(null);
  const list = Object.keys(data).filter((k) => data[k].cat === cat);
  function toggle(name: string) {
    open(panel === name ? "" : name);
  }
  useEffect(() => {
    images(thumbnails());
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        open("");
        set({ sel: "" });
        hidden(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        history(!e.shiftKey);
      }
      if (get().sel && ["Delete", "Backspace"].includes(e.key)) edit("delete");
      if (get().sel && e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey)
        edit("rotate");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!sel && ["color", "replace"].includes(panel)) open("");
  }, [sel]);
  const btn = (title: string, I: typeof Sun, fn: () => void, off = false) => (
    <button title={title} aria-label={title} onClick={fn} disabled={off}>
      <I />
    </button>
  );
  return (
    <main className={hide ? "hiddenView" : ""}>
      <div className="stage" onPointerDown={() => open("")}>
        <Scene />
      </div>
      {hide ? (
        <div className="return card">
          {btn("显示界面", Minimize, () => hidden(false))}
        </div>
      ) : (
        <>
          <header className="flex items-center">
            <div className="brand">
              <i>
                <HouseHeart />
              </i>
              Cozy Room
            </div>
            <div className="templates">
              <button onClick={() => toggle("rooms")}>
                {titles[room.t]} <ChevronDown size={16} />
              </button>
              {panel === "rooms" && (
                <section className="card popup">
                  {titles.map((n, t) => (
                    <button
                      key={n}
                      onClick={() => {
                        commit(template(t), "");
                        reset();
                        open("");
                        toast("已加载模板，可撤销");
                      }}
                    >
                      {n}
                      {room.t === t && <Check size={16} />}
                    </button>
                  ))}
                  <small>切换将重置布置，可撤销</small>
                </section>
              )}
            </div>
            <div className="flex ml-auto gap-1 actions">
              {btn("撤销", Undo2, () => history(), !past.length)}
              {btn("重做", Redo2, () => history(false), !future.length)}
            </div>
            <button className="save" onClick={() => capture()}>
              <Camera />
              保存图片
            </button>
          </header>
          <nav className="card">
            {tabs.map((n, j) => {
              const I = icons[j];
              return (
                <button
                  className={cat === j ? "active" : ""}
                  key={n}
                  onClick={() => {
                    tab(j);
                    strip.current?.scrollTo(0, 0);
                    if (panel !== "replace") open("");
                  }}
                >
                  <I />
                  {n}
                </button>
              );
            })}
          </nav>
          <aside>
            <div className="card">
              {btn("灯光与时间", Sun, () => toggle("light"))}
            </div>
            <div className="card">
              {btn("放大", Plus, () => zoom(1.14))}
              {btn("缩小", Minus, () => zoom(0.88))}
              <hr />
              {btn("重置视角", Scan, reset)}
            </div>
            <div className="card">
              {btn("隐藏界面", Maximize, () => {
                hidden(true);
                set({ sel: "" });
                open("");
              })}
            </div>
          </aside>
          {panel === "light" && (
            <section className="card light">
              <b>灯光与时间</b>
              <div className="flex">
                {["清晨", "午后", "黄昏", "夜晚"].map((s, j) => (
                  <button
                    key={s}
                    className={room.time === j ? "active" : ""}
                    onClick={() => commit({ time: j })}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <label>
                亮度　{Math.round(room.power * 100)}%
                <input
                  type="range"
                  min=".45"
                  max="1.45"
                  step=".05"
                  value={room.power}
                  onChange={(e) => commit({ power: +e.target.value })}
                />
              </label>
            </section>
          )}
          {o && (
            <div className="card edit flex items-center">
              <b>{data[o.k].name}</b>
              {btn("旋转", RotateCw, () => edit("rotate"))}
              {btn("复制", Copy, () => edit("copy"))}
              {btn("颜色", Palette, () => toggle("color"))}
              {btn("替换", Replace, () => toggle("replace"))}
              {btn("删除", Trash2, () => edit("delete"))}
              {btn("取消选择", X, () => set({ sel: "" }))}
              {panel === "color" && (
                <div className="card colors">
                  {[data[o.k].color, ...colors].map((c) => (
                    <button
                      key={c}
                      style={{ background: c }}
                      onClick={() =>
                        commit({
                          items: room.items.map((i) =>
                            i === o ? { ...i, c } : i,
                          ),
                        })
                      }
                    >
                      {c === o.c && <Check />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {panel === "replace" && o && (
            <div className="replace">在下方选择要替换的物品</div>
          )}
          <footer className="card">
            {cat === 4 ? (
              <div className="decor">
                {(["wall", "wood"] as const).map((k, j) => (
                  <div key={k}>
                    {j ? "地板" : "墙面"}
                    {[j ? "#e6ae76" : "#ffe1af", ...colors].map((c) => (
                      <button
                        key={c}
                        style={{ background: c }}
                        onClick={() => commit({ [k]: c })}
                      >
                        {room[k] === c && <Check />}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <>
                <button
                  aria-label="上一页"
                  onClick={() =>
                    strip.current?.scrollBy({ left: -440, behavior: "smooth" })
                  }
                >
                  <ChevronLeft />
                </button>
                <motion.div
                  className="strip"
                  ref={strip}
                  key={cat}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {list.map((k) => (
                    <button
                      key={k}
                      onClick={() => {
                        edit(panel === "replace" && o ? "replace" : "add", k);
                        open("");
                      }}
                    >
                      {pics[k] && <img src={pics[k]} draggable={false} />}
                      {data[k].name}
                    </button>
                  ))}
                </motion.div>
                <button
                  aria-label="下一页"
                  onClick={() =>
                    strip.current?.scrollBy({ left: 440, behavior: "smooth" })
                  }
                >
                  <ChevronRight />
                </button>
              </>
            )}
          </footer>
          <div className="help">
            {btn("操作指南", HelpCircle, () => toggle("help"))}
          </div>
          {panel === "help" && (
            <section className="card guide">
              <b>操作指南</b>
              <p>
                点击下方物品添加，拖动摆放。选中后可换色、旋转、复制或删除。
              </p>
              <p>拖动空白处或按住右键旋转视角，滚轮或双指缩放。</p>
              <p>R 旋转 · Delete 删除 · Ctrl / ⌘ Z 撤销</p>
              布置自动保存到本机浏览器。
            </section>
          )}
        </>
      )}
      {msg && <div className="toast">{msg}</div>}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
