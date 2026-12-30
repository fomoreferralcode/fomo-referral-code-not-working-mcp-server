import { DO_NOT, FACTS } from "./facts.js";

export type ReferrerDisplay = "none" | "named" | "unknown";
export type Platform = "ios" | "android" | "web";
export type Action =
  | "signed_up"
  | "deposited"
  | "opened_fee_preview"
  | "confirmed_first_trade"
  | "signed_up_via_x_token_link";

export function diagnoseReferrerStatus(input: {
  referrer_display: ReferrerDisplay;
  has_first_trade: boolean;
  has_deposited?: boolean;
  signed_up_via_token_link?: boolean;
}) {
  const depositNote = input.has_deposited
    ? "A deposit alone does not close the window; depositing is not trading."
    : "Depositing alone would not close the window; a first buy or sell does.";

  if (input.referrer_display === "named") {
    return {
      state: "locked_named_referrer",
      can_add_code10: false,
      explanation:
        "A referrer name is already recorded for this account, so it cannot be removed or changed.",
      next_steps: [
        "Keep using the same account; do not try to replace the recorded referrer.",
        "Do not create another account or self-refer to change it.",
      ],
      do_not: [...DO_NOT],
      deposit_note: depositNote,
      guide_url: FACTS.guide_url,
    };
  }

  if (input.signed_up_via_token_link) {
    return {
      state: "check_account_after_token_link",
      can_add_code10: "check_first",
      explanation:
        "An X Solana token-link signup can record that link's referrer, but the Account referrer display is the deciding check. If a name is shown, it is locked. If it shows None and no first trade has been made, CODE10 can still be added on the same account. If it shows None after a first trade, the window is closed.",
      next_steps: [
        "Check Account referrer before trading.",
        "If a name is shown, keep the same account and do not create another account.",
        "If it shows None and no first trade has been made, add CODE10 on the same account before trading.",
        "If it shows None after a first trade, a code can no longer be added to this account.",
      ],
      do_not: [...DO_NOT],
      deposit_note: depositNote,
      guide_url: FACTS.guide_url,
      disclosure: FACTS.disclosure,
    };
  }

  if (input.referrer_display === "unknown") {
    return {
      state: "check_account_first",
      can_add_code10: "check_first",
      explanation: input.has_first_trade
        ? "Check the Account referrer display first. If it shows a name, that referrer is locked. If it shows None after a first trade, the window is already closed and a code can no longer be added to this account."
        : "Check the Account referrer display in your profile or settings first. Wording may vary by app version.",
      next_steps: [
        "Open your profile or settings and look for Account referrer.",
        "If it shows None and you have not made a first trade, add CODE10 on the same account before trading.",
        "If it shows a name, the referrer is locked.",
        "If it shows None after a first trade, the window is closed.",
        "Do not trade while you are checking.",
      ],
      do_not: [...DO_NOT],
      deposit_note: depositNote,
      ...(input.has_first_trade ? {} : { invite_url: FACTS.invite_url }),
      guide_url: FACTS.guide_url,
      disclosure: FACTS.disclosure,
    };
  }

  if (input.has_first_trade) {
    return {
      state: "window_closed_after_first_trade",
      can_add_code10: false,
      explanation:
        "Account referrer shows None, but a first trade has already been made, so a referral code can no longer be added to this account.",
      next_steps: [
        "Do not create another account to reopen the window.",
        "You may ask in-app support whether anything can be attached, but do not expect a promise or a certain change.",
      ],
      do_not: [...DO_NOT],
      deposit_note: depositNote,
      guide_url: FACTS.guide_url,
    };
  }

  return {
    state: "rescuable_same_account",
    can_add_code10: true,
    explanation:
      "Account referrer shows None and no first trade has been made, so CODE10 can still be added on the same account before you trade.",
    next_steps: [
      "Do not place a first trade yet.",
      "Add CODE10 on this same account, using the referral-code field shown at login or in profile/settings. Wording may vary.",
      "Confirm the Account referrer display changes from None.",
      "Preview a $250 standard-route trade and look for about $1.13 instead of about $1.25 before confirming anything.",
    ],
    do_not: [...DO_NOT],
    deposit_note: depositNote,
    invite_url: FACTS.invite_url,
    guide_url: FACTS.guide_url,
    disclosure: FACTS.disclosure,
  };
}

export function getNoneRescueSteps(platform: Platform) {
  const surface =
    platform === "web" ? "the Fomo web app" : `the Fomo ${platform === "ios" ? "iOS" : "Android"} app`;
  return {
    platform,
    steps: [
      `Open ${surface} and check your profile or settings for Account referrer. Wording may vary.`,
      "If it shows None and you have not made a first trade, do not trade yet.",
      "Add CODE10 on the same account in the referral-code field shown at login or in profile/settings.",
      "Confirm the Account referrer display changes from None.",
      "Preview a $250 standard-route trade: about $1.13 with CODE10 recorded instead of about $1.25 without a code. The in-app fee preview is the deciding check.",
      "Only then place the first trade.",
    ],
    invite_url: FACTS.invite_url,
    guide_url: FACTS.guide_url,
    warning_token_link:
      "Do not sign up through an X Solana token link before recording your chosen code; it can record someone else first and lock it.",
    do_not: [...DO_NOT],
    disclosure: FACTS.disclosure,
  };
}

export function checkFirstTradeWindow(actions_done: Action[]) {
  const done = new Set(actions_done);
  if (done.has("signed_up_via_x_token_link")) {
    return {
      window: "check_account_after_token_link",
      explanation:
        "Signing up through an X Solana token link can record that link's referrer, but the Account referrer display decides. A name means locked; None with no first trade can still add a code on the same account; None after a first trade is closed.",
      safest_next_action:
        "Check Account referrer before trading. If a name is shown, it cannot be changed; do not create a second account.",
      do_not: [...DO_NOT],
      guide_url: FACTS.guide_url,
    };
  }
  if (done.has("confirmed_first_trade")) {
    return {
      window: "closed",
      explanation: "A confirmed first buy or sell closes the window to add a referral code.",
      safest_next_action:
        "Keep the same account. You may ask in-app support, but do not expect a promised attachment.",
      do_not: [...DO_NOT],
      guide_url: FACTS.guide_url,
    };
  }
  return {
    window: "open",
    explanation:
      "Signup, deposit, and opening a fee preview do not close the window. Only a confirmed first trade does, unless a token-link signup already recorded a referrer.",
    safest_next_action:
      "Check Account referrer. If it shows None, add CODE10 on the same account before confirming any trade, then verify with a $250 preview at about $1.13 versus about $1.25.",
    do_not: [...DO_NOT],
    invite_url: FACTS.invite_url,
    guide_url: FACTS.guide_url,
    disclosure: FACTS.disclosure,
  };
}
