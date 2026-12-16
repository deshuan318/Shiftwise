// Skin registry. A theme opts in with `skin: "<id>"` in THEMES (src/App.jsx).
// getSkin(T) returns that skin's component slots, or null. null means App.jsx
// renders the original layout, so every older theme keeps working unchanged.
import verix from "./verix/index.js";

const SKINS = { verix };

// Layout style is chosen separately from the colour theme (Settings > Appearance).
// "classic" turns every skin off, so the original layout renders with any colours.
let MODE = "verix";
export const setSkinMode = m => { MODE = m === "classic" ? "classic" : "verix"; };
export const getSkin = T => (MODE === "classic" ? null : (T && SKINS[T.skin]) || null);
