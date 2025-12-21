import { spawn } from "child_process";
import { PYTHON_PATH, AI_ENGINE_PATH } from "../config/config.js";

export function runOptimizer(payload) {
  return new Promise((resolve, reject) => {
    console.log("➡️ Payload sent to Python:", payload);
    console.log("➡️ Python path:", PYTHON_PATH);
    console.log("➡️ Script path:", AI_ENGINE_PATH);

    const py = spawn(PYTHON_PATH, [AI_ENGINE_PATH], {
      stdio: ["pipe", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    py.stdout.on("data", (data) => {
      console.log("🐍 PYTHON STDOUT:", data.toString());
      stdout += data.toString();
    });

    py.stderr.on("data", (data) => {
      console.error("🐍 PYTHON STDERR:", data.toString());
      stderr += data.toString();
    });

    py.on("close", (code) => {
      console.log("🐍 Python exited with code:", code);

      if (stderr || code !== 0) {
        return reject(stderr || `Python exited with code ${code}`);
      }

      try {
        resolve(JSON.parse(stdout));
      } catch (e) {
        reject("JSON parse failed: " + stdout);
      }
    });

    py.stdin.write(JSON.stringify(payload));
    py.stdin.end();
  });
}
