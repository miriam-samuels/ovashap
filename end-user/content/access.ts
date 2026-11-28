export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export const isPhone = (value: string) => /^\+?(234|27|0)/.test(value.trim()) && value.replace(/\D/g, "").length >= 10;
export const PHONE_HINT = "Nigeria (+234) or South Africa (+27)";

export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "Contains a letter", test: (value: string) => /[a-z]/i.test(value) },
  { label: "Contains a number", test: (value: string) => /\d/.test(value) },
] as const;

export const meetsPasswordRules = (value: string) => PASSWORD_RULES.every((rule) => rule.test(value));

export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 42;

export const LOCK_MINUTES = 15;

export const PIN_ERROR_MS = 900;

export const REJECTION_REASON = "We couldn’t confirm your phone number. Contact us if you think this is a mistake.";
