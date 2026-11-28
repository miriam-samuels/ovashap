import { isActiveRoute, ROUTES } from "@/constants/routes";

export const SETTINGS_TABS = [
  { key: "profile", label: "Business profile", href: ROUTES.settings.businessProfile },
  { key: "verification", label: "Business verification", href: ROUTES.settings.verification },
  { key: "approvals", label: "Customer approvals", href: ROUTES.settings.customerApprovals },
  { key: "security", label: "Security", href: ROUTES.settings.security },
  { key: "notifications", label: "Notification preferences", href: ROUTES.settings.notifications },
] as const;

export type SettingsTabKey = (typeof SETTINGS_TABS)[number]["key"];

export const settingsLabel = (pathname: string) => SETTINGS_TABS.find((tab) => isActiveRoute(pathname, tab.href))?.label;

export const COUNTRIES = [
  { value: "NG", label: "Nigeria" },
  { value: "ZA", label: "South Africa" },
] as const;

export const IDLE_MINUTES = 15;

export const MIN_PASSWORD = 8;

export type TwoFactorMethod = "app" | "sms" | "off";

export const RESEND_SECONDS = 42;

export const EMAIL_PREFERENCE_LABELS: Record<string, string> = {
  ACCOUNT_STATUS: "Account approved, rejected, suspended or reactivated",
  NEW_CUSTOMER: "New customer signup",
  CHAT_OPENED: "Chat opened",
  CHAT_MESSAGE: "New chat message",
  CHAT_ESCALATION: "Escalation answered by Ovashap",
  RATE_CHANGED: "Base rate changed",
  WALLET_MOVEMENT: "Sub-account movement",
  MARGIN_EARNED: "Margin earned on a sale",
  SALE_FAILED: "Sale failed",
  SALE_STATUS: "Sale updates",
  DEPOSIT_STATUS: "Deposit updates",
  WITHDRAWAL_STATUS: "Withdrawal updates",
  DOMAIN_STATUS: "Custom domain status",
  KYB_STATUS: "Business verification",
  SECURITY: "Security",
  RECONCILIATION: "Reconciliation",
};

export const SETTINGS_COPY = {
  profile: {
    title: "Business profile",
    description: "Ovashap uses these details to contact you.",
    nameHint: "Your legal or display name",
    nameError: "Enter your business name.",
    emailError: "Enter a valid email address.",
    saved: "Changes saved",
  },
  approvals: {
    title: "Customer approvals",
    description: "Decide how new signups join your storefront.",
    switchTitle: "Auto-approve new signups",
    switchBody: "When on, new signups are approved automatically. Customers already pending stay pending.",
  },
  security: {
    bannerTitle: "Every sign-in is protected",
    banner: (email: string) =>
      `You sign in with your password and a one-time code sent to ${email}. You’re signed out after ${IDLE_MINUTES} minutes without activity.`,
    twoFactorTitle: "Two-factor authentication (2FA)",
    twoFactorOff:
      "Required to withdraw from your wallets or earnings and to sell crypto. Turn it on, then choose SMS or an authenticator app. Only one method can be on at a time.",
    twoFactorOn: {
      app: "Required to withdraw from your wallets or earnings and to sell crypto. You’ll enter a code from your authenticator app each time.",
      sms: "Required to withdraw from your wallets or earnings and to sell crypto. You’ll enter a code from your phone each time.",
    },
    turnedOff: { title: "2FA is off", description: "Turn it back on before your next withdrawal or sell." },
    passwordUpdated: { title: "Password updated", description: "Use your new password next time you sign in." },
    sessionsDescription: "Devices signed in to your merchant portal.",
  },
  notifications: {
    title: "Email notifications",
    description: "Choose which emails you get. Everything still shows in the app.",
    securityTitle: "Security emails",
    securityBody: "New-device sign-in and password changes. These can’t be turned off.",
    saved: "Preferences saved",
  },
} as const;
