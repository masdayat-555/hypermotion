// Expressions-pack — titik masuk (Fase 4).
// Satu tempat untuk memakai ekspresi baru + transisi halus:
//   resolveExpr("confused") / exprLevel("surprise", 5) / smoothExpr(t, seq).
import {
  EXPR_PRESETS, BASE_EXPR_POSE, EXPR_LEVELS, EXPR_PRESET_FILES,
  exprPreset, exprAtLevel, resolveExpr, exprLevel,
} from "./presets.js";
import { MICRO, smoothExpr } from "./transitions.js";

export {
  EXPR_PRESETS, BASE_EXPR_POSE, EXPR_LEVELS, EXPR_PRESET_FILES,
  exprPreset, exprAtLevel, resolveExpr, exprLevel, MICRO, smoothExpr,
};
