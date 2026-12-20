/**
 * The Phase 1 market baseline. Provider IDs remain deliberately unassigned
 * until the client selects Turkey/UAE payment, tax and fulfilment providers.
 * This keeps country rules explicit and prevents checkout from falling back to
 * currency conversion or an unapproved provider.
 */
export const PHASE_ONE_MARKETS = [
  {
    code: "tr",
    name: "Turkey",
    currencyCode: "try",
    locales: ["en", "tr"],
    taxLabel: "KDV",
    taxIncluded: true,
    requiredProductNotice:
      "Takviye edici gıdalar normal beslenmenin yerine geçmez. İlaç değildir.",
  },
  {
    code: "ae",
    name: "United Arab Emirates",
    currencyCode: "aed",
    locales: ["en"],
    futureLocales: ["ar"],
    taxLabel: "VAT",
    taxIncluded: true,
    requiredProductNotice: "Use only as directed. This product is not intended to diagnose, treat, cure or prevent disease.",
  },
] as const;

export type PhaseOneMarket = (typeof PHASE_ONE_MARKETS)[number];
