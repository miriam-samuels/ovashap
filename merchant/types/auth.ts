export type Role = "ADMIN" | "MERCHANT" | "CUSTOMER";

export type MerchantStatus = "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED";

export interface MyMerchant {
  id: string;
  slug: string;
  name: string;
  status: MerchantStatus;
  statusReason: string | null;
  logoUrl: string | null;
  primaryColor: string;
}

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
  status: string;
  statusReason: string | null;
  approved: boolean;
  emailVerified: boolean;
  emailVerificationRequired: boolean;
  createdAt: string;
  merchant: MyMerchant | null;
}
