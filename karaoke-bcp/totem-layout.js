const KEY = "cuylandia-totem-layout-v1";
const DEFAULTS = { top: 6, bottom: 4, linked: true };
const MIN = 0, MAX = 20;
const clamp = (value, fallback) => Number.isFinite(value) ? Math.round(Math.max(MIN, Math.min(MAX, value)) * 2) / 2 : fallback;
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "null");
    return { top: clamp(data?.top, DEFAULTS.top), bottom: clamp(data?.bottom, DEFAULTS.bottom), linked: typeof data?.linked === "boolean" ? data.linked : DEFAULTS.linked };
  } catch { return { ...DEFAULTS }; }
}
export function mountTotemLayout(section) {
  let state = read();
  const top = section.querySelector("#totemTop"), bottom = section.querySelector("#totemBottom"), linked = section.querySelector("#totemLinked");
  function reflect() {
    document.documentElement.style.setProperty("--totem-top", `${state.top}dvh`);
    document.documentElement.style.setProperty("--totem-bottom", `${state.bottom}dvh`);
    for (const [key, input] of [["top", top], ["bottom", bottom]]) {
      input.value = state[key];
      input.setAttribute("aria-valuetext", `${state[key]}% de la altura de pantalla`);
      section.querySelector(`[data-totem-value="${key}"]`).value = `${state[key]}%`;
    }
    linked.checked = state.linked;
  }
  function save() {
    reflect();
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { section.querySelector("#totemSaveHint").textContent = "Aplicado en vivo. Este navegador no permite guardar el ajuste."; }
  }
  function move(key, value) {
    if (state.linked) {
      const requested = clamp(value, state[key]) - state[key];
      const delta = Math.max(MIN - Math.min(state.top, state.bottom), Math.min(MAX - Math.max(state.top, state.bottom), requested));
      state = { ...state, top: state.top + delta, bottom: state.bottom + delta };
    } else state = { ...state, [key]: clamp(value, state[key]) };
    save();
  }
  top.addEventListener("input", () => move("top", Number(top.value)));
  bottom.addEventListener("input", () => move("bottom", Number(bottom.value)));
  linked.addEventListener("change", () => { state.linked = linked.checked; save(); });
  section.querySelector("#resetTotemLayout").onclick = () => { state = { ...DEFAULTS }; save(); };
  window.addEventListener("storage", event => { if (event.key === KEY) { state = read(); reflect(); } });
  reflect();
}
