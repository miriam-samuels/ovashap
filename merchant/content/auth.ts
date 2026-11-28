export const AUTH_PITCH = {
  signIn: {
    title: "Your own crypto storefront, live in minutes!",
    body: "Your customers sell USDT, BTC and other supported crypto to your brand and get paid in Naira or Rand. You set the rate.",
  },
  signUp: {
    title: "Get your own crypto storefront ⚡",
    body: "Your customers sell USDT, BTC and other supported crypto to your brand and get paid in Naira or Rand. You set the rate.",
  },
} as const;

export const COIN_PILE_STICKERS = ["Exchange Made easy", "Your Crypto Storefront", "Set your rates"] as const;

export const SUPPORT_EMAIL = "merchants@ovashap.com";

export const SIGN_UP_DEFAULTS = {
  business: "",
  country: "NG",
  email: "",
  name: "",
  phone: "",
  password: "",
  confirm: "",
};

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const MIN_PASSWORD = 8;
export const STRONG_PASSWORD = 12;
export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 42;

export const SETUP_STEPS = ["Business name", "Logo & colour", "Subdomain"] as const;

export const BRAND_SWATCHES = ["#5551FF", "#8440EA", "#22C55E", "#012826", "#EF4444", "#111827"] as const;

export const STOREFRONT_SUFFIX = ".ovashap.app";
export const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
export const APPLICATION_STEPS = [
  "Ovashap reviews your application",
  "You get an email with the decision",
  "Once approved, sign in and start accepting from customers",
] as const;

export const REJECTION_REASON = "We couldn’t confirm the business details you gave. Please contact us with your registration documents.";

export function contrastWithWhite(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return 0;
  const [r, g, b] = [0, 2, 4].map((start) => {
    const channel = parseInt(match[1].slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

export const isHexColour = (value: string) => /^#[0-9a-f]{6}$/i.test(value.trim());

export function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "AE"
  );
}
