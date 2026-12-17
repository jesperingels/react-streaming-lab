import type { Product } from "./catalog";
// Original fictional data. This mode is always explicitly selected and labelled.
const names = ["Arc desk lamp", "Basin ceramic cup", "Cove notebook", "Dune cotton throw", "Ember candle", "Fold bookend", "Grove plant pot", "Halo wall clock", "Inlet water bottle", "Juniper desk tray", "Kite reading light", "Loom cushion", "Mesa carafe", "Nest storage box", "Orbit pen stand", "Pebble coaster", "Quill sketchbook", "Reed basket", "Slate serving board", "Tide glass vase"];
export const fixtureProducts: Product[] = names.map((title, i) => ({ id: i + 1, title, category: ["Workspace", "Home", "Everyday"][i % 3], price: Number((12 + i * 3.75).toFixed(2)), stock: i === 0 ? 0 : (i * 13) % 97 }));
