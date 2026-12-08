// Forms-pack — titik masuk (Fase 4).
// Satu tempat untuk memakai semua bentuk: buildForm("liquid") / ("viscous") /
// ("jelly") / ("gemoy") — preset default langsung pakai, override opsional.
import { FORM_PRESETS, FORM_NAMES, FORM_LABELS, FORM_SUBS, withPreset, scaledPreset } from "./presets.js";
import { buildLiquid } from "./liquid.js";
import { buildViscous } from "./viscous.js";
import { buildJelly } from "./jelly.js";
import { buildGemoy } from "./gemoy.js";

export { FORM_PRESETS, FORM_NAMES, FORM_LABELS, FORM_SUBS, withPreset, scaledPreset };
export { buildLiquid, buildViscous, buildJelly, buildGemoy };

const BUILDERS = { liquid: buildLiquid, viscous: buildViscous, jelly: buildJelly, gemoy: buildGemoy };

/** Bangun bentuk dari preset: buildForm("jelly", { bounce: 1.4 }, { pos }).
 *  `overrides` = parameter preset yang diubah; `opts` = opsi builder (pos). */
export function buildForm(name, overrides = {}, opts = {}) {
  const build = BUILDERS[name];
  if (!build) throw new Error(`bentuk tidak dikenal: ${name} (pilih: ${FORM_NAMES.join(", ")})`);
  return build(withPreset(name, overrides), opts);
}
