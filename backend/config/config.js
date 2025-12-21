import path from "path";

export const PYTHON_PATH = "py"; // Python 3.13 (Windows safe)

export const AI_ENGINE_PATH = path.resolve(
  process.cwd(),
  "../ai-engine/main_pipeline.py"
);
