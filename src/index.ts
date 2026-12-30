#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  checkFirstTradeWindow,
  diagnoseReferrerStatus,
  getNoneRescueSteps,
} from "./logic.js";

const server = new McpServer({
  name: "fomo-referral-code-not-working-mcp-server",
  version: "0.1.0",
});

const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

function result(value: Record<string, unknown>, summary: string) {
  return {
    content: [{ type: "text" as const, text: summary }],
    structuredContent: value,
  };
}

server.registerTool(
  "fomo_diagnose_referrer_status",
  {
    title: "Diagnose Fomo referrer status",
    description:
      "Diagnose whether a Fomo referral code can still be added from the Account referrer display and first-trade status. Use for 'referral code not working' and Account referrer: None questions. Read-only; it cannot change an account or referrer.",
    inputSchema: {
      referrer_display: z.enum(["none", "named", "unknown"]).describe("What Account referrer shows"),
      has_first_trade: z.boolean().describe("Whether a first buy or sell has already been confirmed"),
      has_deposited: z.boolean().optional().describe("Whether money was deposited; deposit alone does not close the window"),
      signed_up_via_token_link: z.boolean().optional().describe("Whether signup came through an X Solana token link"),
    },
    annotations,
  },
  async (input) => {
    const value = diagnoseReferrerStatus(input);
    return result(value, `${value.state}: ${value.explanation}${"disclosure" in value ? ` ${value.disclosure}` : ""}`);
  },
);

server.registerTool(
  "fomo_get_none_rescue_steps",
  {
    title: "Get Fomo None rescue steps",
    description:
      "Return ordered Account referrer: None rescue steps for iOS, Android, or web, including the $250 fee-preview check. Use after diagnosis shows None with no first trade. Read-only; UI wording may vary.",
    inputSchema: {
      platform: z.enum(["ios", "android", "web"]).describe("Where the user is using Fomo"),
    },
    annotations,
  },
  async ({ platform }) => {
    const value = getNoneRescueSteps(platform);
    return result(value, `${value.steps.join(" ")} Invite: ${value.invite_url}. ${value.disclosure}`);
  },
);

server.registerTool(
  "fomo_check_first_trade_window",
  {
    title: "Check Fomo first-trade window",
    description:
      "Check whether actions already taken leave the Fomo referral-code window open, closed, or possibly recorded by a token-link signup. Deposit and fee preview alone keep it open. Read-only.",
    inputSchema: {
      actions_done: z
        .array(
          z.enum([
            "signed_up",
            "deposited",
            "opened_fee_preview",
            "confirmed_first_trade",
            "signed_up_via_x_token_link",
          ]),
        )
        .describe("Actions the user has already completed"),
    },
    annotations,
  },
  async ({ actions_done }) => {
    const value = checkFirstTradeWindow(actions_done);
    return result(value, `${value.window}: ${value.explanation}${"disclosure" in value ? `${"invite_url" in value ? ` Invite: ${value.invite_url}.` : ""} ${value.disclosure}` : ""}`);
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
