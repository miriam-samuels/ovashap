export type Role = "ADMIN" | "MERCHANT" | "CUSTOMER";

export type CustomerStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface LoginInput {
  email: string;
  password: string;
  merchantSlug?: string;
}

export interface AuthChallenge {
  id: string;
  expiresAt: string;
  resendAt: string;
}

export interface LoginResult {
  requiresCode: boolean;
  challenge: AuthChallenge | null;
  session: { token: string; merchantSlug: string | null } | null;
  deviceToken: string | null;
}

export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: Role;
  merchantId: string | null;
  status: CustomerStatus;
  statusReason: string | null;
  approved: boolean;
  emailVerified: boolean;
  emailVerificationRequired: boolean;
  createdAt: string;
}
