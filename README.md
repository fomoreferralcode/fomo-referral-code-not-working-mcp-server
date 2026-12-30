# Fomo Referral Code Not Working — None Rescue MCP Server

Unofficial, read-only MCP server that diagnoses why a Fomo referral code cannot be added and gives the safe Account referrer: None rescue steps. It does not connect to a Fomo account, cannot change a referrer, and never asks for a token, cookie, API key, private key, or seed phrase.

## Quick answer

| Account referrer | First trade made? | Result |
| --- | --- | --- |
| None | No | A code can still be added on the same account before trading. |
| None | Yes | The window is closed. |
| A name | Either | The referrer is locked and cannot be changed. |
| Unknown | Either | Check the account display first; do not trade while checking. |

A deposit does not close the window. A confirmed first buy or sell does. Signing up through an X Solana token link can record that link's referrer first and lock it.

CODE10 is a verified active code for 10% off the standard percentage spot fee, from 0.50% to 0.45%. The deciding receipt check is a $250 standard-route preview: about $1.13 with CODE10 recorded instead of about $1.25 without a code.

## Install

```json
{
  "mcpServers": {
    "fomo-referral-code-not-working": {
      "command": "npx",
      "args": ["-y", "fomo-referral-code-not-working-mcp-server"]
    }
  }
}
```

No environment variables or account connection are required. Transport is stdio.

## Tools

### `fomo_diagnose_referrer_status`

Diagnoses `rescuable_same_account`, `window_closed_after_first_trade`, `locked_named_referrer`, or `check_account_first`.

```json
{
  "referrer_display": "none",
  "has_first_trade": false,
  "has_deposited": true
}
```

The result explains that depositing is not trading, gives ordered next steps, and always warns against a second account, self-referral, a test trade, and token-link signup before recording a chosen code.

### `fomo_get_none_rescue_steps`

Returns iOS, Android, or web rescue steps: check Account referrer, add CODE10 on the same account if it shows None and no first trade has been made, confirm the display changes, then verify the $250 preview before trading. UI wording may vary.

### `fomo_check_first_trade_window`

Checks actions already taken. Signup, deposit, and opening a fee preview keep the window open. A confirmed first trade closes it. An X token-link signup can lock another referrer.

## Examples

- “My Fomo account referrer says None. Can I still add a code?”
- “I deposited but have not traded yet. Is it too late?”
- “I already made my first trade. Can I add CODE10?”
- “I signed up from a Solana token link on X. What happened?”

For the human-readable rescue guide, read [Fomo referral code not working: check Account referrer: None](https://fomoreferralcodes.app/referral-code-not-working/). New accounts can [open the CODE10 invite](https://fomo.family/r/CODE10) and enter CODE10 at login before deposit and before the first trade. Existing None accounts should [add CODE10 on the same account](https://fomo.family/r/CODE10) before trading. The order of operations is also explained in [how to use a Fomo referral code](https://fomoreferralcodes.app/how-it-works/).

## Facts and limits



- Standard spot fee: 0.50%; with a documented referral discount: 0.45%.
- $250 standard-route receipt: about $1.13 with CODE10, about $1.25 without a code. The in-app fee preview is the deciding check.
- Small Solana flat-band trades can save $0 with every code, so they are a poor discount test.
- Select majors at 0.05%, network fees, and slippage are not discounted by the code.
- No invitee perps discount is documented.
- Support attachment is never promised by this server.

## Referral code and disclosure

Use [CODE10 before your first trade](https://fomo.family/r/CODE10). CODE10 is our referral code. The referrer earns 25% of spot trading fees from referred users. Perps referral rewards count only after the referrer holds USDC in their own perps account; earlier perps trades do not count, perps rewards are separate from the cash balance, and the perps rate is unpublished. The 25% figure is spot only.

## When not to use this

This is not financial advice, not an official Fomo API or SDK, and not a way to change a locked referrer. It does not teach account-control automation. Never create a second account or self-refer to reopen a closed window.

## Development

```bash
npm install
npm test
npx @modelcontextprotocol/inspector node dist/index.js
```

## License

MIT.

[![fomoreferralcode/fomo-referral-code-not-working-mcp-server MCP server](https://glama.ai/mcp/servers/@fomoreferralcode/fomo-referral-code-not-working-mcp-server/badge)](https://glama.ai/mcp/servers/@fomoreferralcode/fomo-referral-code-not-working-mcp-server)
