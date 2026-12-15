// Skin registry. A theme opts in with `skin: "<id>"` in THEMES (src/App.jsx).
// getSkin(T) returns that skin's component slots, or null. null means App.jsx
// renders the original layout, so every older theme keeps working unchanged.
import verix from "./verix/index.js";

const SKINS = { verix };

export const getSkin = T => (T && SKINS[T.skin]) || null;
