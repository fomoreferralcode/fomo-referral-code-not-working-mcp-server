import test from "node:test";
import assert from "node:assert/strict";
import {
  checkFirstTradeWindow,
  diagnoseReferrerStatus,
  getNoneRescueSteps,
} from "../dist/logic.js";

test("None plus no first trade is rescuable, deposit does not change it", () => {
  const plain = diagnoseReferrerStatus({ referrer_display: "none", has_first_trade: false });
  const deposited = diagnoseReferrerStatus({
    referrer_display: "none",
    has_first_trade: false,
    has_deposited: true,
  });
  assert.equal(plain.state, "rescuable_same_account");
  assert.equal(deposited.state, plain.state);
  assert.match(deposited.deposit_note, /does not close/);
});

test("full display and first-trade matrix", () => {
  assert.equal(diagnoseReferrerStatus({ referrer_display: "none", has_first_trade: true }).state, "window_closed_after_first_trade");
  assert.equal(diagnoseReferrerStatus({ referrer_display: "named", has_first_trade: false }).state, "locked_named_referrer");
  assert.equal(diagnoseReferrerStatus({ referrer_display: "named", has_first_trade: true }).state, "locked_named_referrer");
  assert.equal(diagnoseReferrerStatus({ referrer_display: "unknown", has_first_trade: false }).state, "check_account_first");
  assert.equal(diagnoseReferrerStatus({ referrer_display: "unknown", has_first_trade: true }).state, "check_account_first");
});

test("token link locks and no output recommends a second account", () => {
  const value = diagnoseReferrerStatus({
    referrer_display: "none",
    has_first_trade: false,
    signed_up_via_token_link: true,
  });
  assert.equal(value.state, "locked_named_referrer");
  assert.match(JSON.stringify(value), /Do not create a second account/);
  assert.doesNotMatch(JSON.stringify(value), /create a new account to|make another account to/i);
});

test("rescue steps include receipt check and disclosure", () => {
  const value = getNoneRescueSteps("ios");
  assert.match(value.steps.join(" "), /\$1\.13/);
  assert.match(value.disclosure, /25% of spot/);
  assert.equal(value.invite_url, "https://fomo.family/r/CODE10");
});

test("preview and deposit keep window open; confirmed trade closes it", () => {
  assert.equal(checkFirstTradeWindow(["signed_up", "deposited", "opened_fee_preview"]).window, "open");
  assert.equal(checkFirstTradeWindow(["confirmed_first_trade"]).window, "closed");
  assert.equal(checkFirstTradeWindow(["signed_up_via_x_token_link"]).window, "locked_by_token_link_referrer");
});
