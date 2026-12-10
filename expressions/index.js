// Expressions-pack — titik masuk (Fase 4).
// Satu tempat untuk memakai ekspresi baru + transisi halus + peta universal:
//   resolveExpr("confused") / exprLevel("surprise", 5) / smoothExpr(t, seq)
//   universalOf("rage") / universalAtLevel("surprise", 2.5) / smoothUniversal(t, seq)
//   buildCartoonHead() / buildAnimalHead() — renderer format lain (bukti peta).
import {
  EXPR_PRESETS, BASE_EXPR_POSE, EXPR_LEVELS, EXPR_PRESET_FILES,
  exprPreset, exprAtLevel, resolveExpr, exprLevel,
} from "./presets.js";
import { MICRO, smoothExpr } from "./transitions.js";
import {
  EXPR_MAP_VERSION, FACE_PARAMS, NEUTRAL_UNIVERSAL, UNIVERSAL_EXPRS,
  UNIVERSAL_LEVELS, UNIVERSAL_NAMES, MICRO_UNIVERSAL,
  universalOf, lerpUniversal, universalAtLevel, applyMicro, smoothUniversal,
} from "./map.js";
import { buildCartoonHead, buildAnimalHead } from "./renderers.js";

export {
  EXPR_PRESETS, BASE_EXPR_POSE, EXPR_LEVELS, EXPR_PRESET_FILES,
  exprPreset, exprAtLevel, resolveExpr, exprLevel, MICRO, smoothExpr,
  EXPR_MAP_VERSION, FACE_PARAMS, NEUTRAL_UNIVERSAL, UNIVERSAL_EXPRS,
  UNIVERSAL_LEVELS, UNIVERSAL_NAMES, MICRO_UNIVERSAL,
  universalOf, lerpUniversal, universalAtLevel, applyMicro, smoothUniversal,
  buildCartoonHead, buildAnimalHead,
};
