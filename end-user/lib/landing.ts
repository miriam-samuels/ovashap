import { ROUTES } from "@/constants/routes";
import type { User } from "@/types/auth";

const BY_STATUS = {
  APPROVED: ROUTES.home,
  PENDING: ROUTES.pending,
  REJECTED: ROUTES.rejected,
  SUSPENDED: ROUTES.onHold,
} as const;

export function landingFor(user: User | null | undefined, hasPin?: boolean) {
  if (!user) return ROUTES.signIn;
  if (user.emailVerificationRequired && !user.emailVerified) return ROUTES.signUp.verify;
  if (user.status === "PENDING" || user.status === "REJECTED") return BY_STATUS[user.status];
  if (hasPin === false) return ROUTES.signUp.pin;
  return BY_STATUS[user.status];
}
