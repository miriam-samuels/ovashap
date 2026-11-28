export function strongPassword(value: string) {
  return value.length >= 10 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);
}

export const PASSWORD_RULE = "At least 10 characters, with upper and lower case letters and a number.";

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export const SIGN_IN_TRIES = 5;

export const wrongPasswordText = (left: number) =>
  `Email or password is incorrect. ${left} ${left === 1 ? "try" : "tries"} left.`;

export const BLOCKED = {
  title: "Your account is blocked",
  body: "Ask a Super Admin to reactivate it. Contact hello@ovashap.com if you think this is a mistake.",
} as const;

export const INVITE = {
  inviter: "Ifeoma Nwosu",
  role: "Operations",
  email: "chidi.eze@ovashap.com",
  name: "Chidi Eze",
  phone: "+234 802 555 0192",
  sentOn: "Nov 1, 2026",
} as const;
