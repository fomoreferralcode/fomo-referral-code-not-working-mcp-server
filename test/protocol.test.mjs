import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

function rpcSession() {
  const child = spawn("node", ["dist/index.js"], { stdio: ["pipe", "pipe", "pipe"] });
  let buffer = "";
  const pending = new Map();
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    let index;
    while ((index = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, index);
      buffer = buffer.slice(index + 1);
      if (!line.trim()) continue;
      const message = JSON.parse(line);
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
  });
  let id = 0;
  return {
    call(method, params = {}) {
      const requestId = ++id;
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: requestId, method, params }) + "\n");
      return new Promise((resolve) => pending.set(requestId, resolve));
    },
    notify(method, params = {}) {
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
    },
    close() {
      child.kill();
    },
  };
}

test("stdio protocol lists tools in stable order and calls diagnosis", async () => {
  const session = rpcSession();
  try {
    const init = await session.call("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "test", version: "1.0.0" },
    });
    assert.equal(init.result.serverInfo.name, "fomo-referral-code-not-working-mcp-server");
    session.notify("notifications/initialized");
    const listed = await session.call("tools/list");
    assert.deepEqual(
      listed.result.tools.map((tool) => tool.name),
      [
        "fomo_diagnose_referrer_status",
        "fomo_get_none_rescue_steps",
        "fomo_check_first_trade_window",
      ],
    );
    const called = await session.call("tools/call", {
      name: "fomo_diagnose_referrer_status",
      arguments: { referrer_display: "none", has_first_trade: false, has_deposited: true },
    });
    assert.equal(called.result.structuredContent.state, "rescuable_same_account");
    const invalid = await session.call("tools/call", {
      name: "fomo_diagnose_referrer_status",
      arguments: { referrer_display: "maybe", has_first_trade: false },
    });
    assert.equal(invalid.result.isError, true);
  } finally {
    session.close();
  }
});
