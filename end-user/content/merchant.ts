export const mailtoOf = (merchant: { supportEmail: string }) => `mailto:${merchant.supportEmail}`;

export const LEGAL_LINKS = {
  terms: "https://ovashap.app/terms",
  privacy: "https://ovashap.app/privacy",
} as const;
