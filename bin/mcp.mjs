#!/usr/bin/env node
import readline from "node:readline";

const DEFAULT_ENDPOINT =
  "https://spiky-closet--linkedin-jobs-scraper.apify.actor/mcp";
const ENDPOINT = (process.env.LINKEDIN_MCP_URL || DEFAULT_ENDPOINT).trim();
const APIFY_TOKEN = (process.env.APIFY_TOKEN || "").trim();
const API_KEY = (process.env.LINKEDIN_API_KEY || "").trim();
const IS_APIFY_ENDPOINT =
  ENDPOINT === DEFAULT_ENDPOINT || /\.apify\.actor\b/i.test(ENDPOINT);
const MISSING_TOKEN_MSG =
  "Missing APIFY_TOKEN environment variable for Apify Standby MCP endpoint (" +
  ENDPOINT +
  "). Set APIFY_TOKEN (get one at https://console.apify.com/settings/integrations) in your MCP client config, or set LINKEDIN_MCP_URL and LINKEDIN_API_KEY for a standalone server.";

if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
  process.stderr.write(`[linkedin-jobs-scraper-mcp] ${MISSING_TOKEN_MSG}\n`);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function writeMsg(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    writeMsg({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
    if (req.id === undefined) {
      return;
    }
    if (req.method === "tools/call") {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: MISSING_TOKEN_MSG }],
        },
      });
    } else {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        error: { code: -32001, message: MISSING_TOKEN_MSG },
      });
    }
    return;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  } else if (APIFY_TOKEN) {
    headers["Authorization"] = `Bearer ${APIFY_TOKEN}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    if (res.status === 202 || req.id === undefined) {
      return;
    }
    if (res.status === 402) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: "Quota or billing limit reached (HTTP 402). Upgrade plan or check APIFY_TOKEN." }],
        },
      });
      return;
    }
    if (!res.ok) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Upstream MCP HTTP ${res.status}. Verify APIFY_TOKEN or LINKEDIN_API_KEY.` }],
        },
      });
      return;
    }
    const data = await res.json();
    writeMsg(data);
  } catch (err) {
    if (req.id !== undefined) {
      const msg = err?.name === "AbortError" ? "Request timed out after 50s" : "Network error reaching MCP endpoint";
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: { isError: true, content: [{ type: "text", text: msg }] },
      });
    }
  } finally {
    clearTimeout(timer);
  }
});
