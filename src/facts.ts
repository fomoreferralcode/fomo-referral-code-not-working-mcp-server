export const FACTS = {
  facts_checked: "2026-12-30",
  code: "CODE10",
  invite_url: "https://fomo.family/r/CODE10",
  guide_url: "https://fomoreferralcodes.app/referral-code-not-working/",
  how_it_works_url: "https://fomoreferralcodes.app/how-it-works/",
  standard_spot_fee_percent: 0.5,
  fee_with_code_percent: 0.45,
  receipt_250_usd: { with_code: 1.13, without_code: 1.25 },
  disclosure:
    "CODE10 is our referral code. The referrer earns 25% of spot trading fees from referred users. Perps referral rewards count only after the referrer holds USDC in their own perps account; earlier perps trades do not count, perps rewards are separate from the cash balance, and the perps rate is unpublished. The 25% figure is spot only, and no invitee perps discount is documented.",
} as const;

export const DO_NOT = [
  "Do not create a second account to change a referrer.",
  "Do not self-refer.",
  "Do not place a test trade to check the code; a first buy or sell closes the window.",
  "Do not sign up through an X Solana token link before recording your chosen code; it can record someone else first.",
] as const;
