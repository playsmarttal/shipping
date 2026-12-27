import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import path from "node:path";

const port = Number(process.env.TEST_PORT ?? 3112);
const service = "playsmart-shipping";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsx = path.join(root, "node_modules", ".bin", "tsx");

async function waitForHealth() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      if (response.ok) return response.json();
    } catch {
      // server is still starting
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`${service} did not become healthy`);
}

test("GET /health reports the service name", async () => {
  const child = spawn(tsx, ["src/server.ts"], {
    cwd: root,
    stdio: "inherit",
    detached: true,
    env: {
      ...process.env,
      PORT: String(port),
      SERVICE_TOKEN: process.env.SERVICE_TOKEN ?? "ci-service-token",
    },
  });
  try {
    const body = await waitForHealth();
    assert.equal(body.ok, true);
    assert.equal(body.service, service);
  } finally {
    if (child.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
    }
    await new Promise((resolve) => child.once("exit", resolve));
  }
});
