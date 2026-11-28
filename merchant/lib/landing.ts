import { ROUTES } from "@/constants/routes";
import type { User } from "@/types/auth";

const BY_STATUS = {
  ACTIVE: ROUTES.dashboard,
  PENDING: ROUTES.auth.pending,
  REJECTED: ROUTES.auth.rejected,
  SUSPENDED: ROUTES.dashboard,
} as const;

export function landingFor(user: User | null | undefined) {
  if (!user) return ROUTES.auth.signIn;
  if (user.emailVerificationRequired && !user.emailVerified) return ROUTES.auth.verifyEmail;
  return user.merchant ? BY_STATUS[user.merchant.status] : ROUTES.dashboard;
}
