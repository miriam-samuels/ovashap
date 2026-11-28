export interface SignupLegalPolicy {
  mode: "REQUIRED" | "UNCONFIGURED_TEST" | "UNAVAILABLE";
  canRegister: boolean;
  fingerprint: string | null;
  documents: { id: string; label: string; url: string }[];
}

export interface MerchantRegistration {
  invitationToken: string;
  email: string;
  password: string;
  name: string;
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
  consent?: { accepted: true; fingerprint: string };
}

export type SetupStepName = "BUSINESS" | "BRAND" | "ADDRESS" | "DONE";

export interface MerchantSetup {
  step: SetupStepName;
  deferred: boolean;
  version: number;
  name: string;
  primaryColor: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  slug: string;
  addressVersion: number;
  merchantStatus: string;
}

export interface MerchantSetupInput {
  action: Exclude<SetupStepName, "DONE"> | "BACK" | "DEFER" | "RESUME";
  expectedVersion: number;
  name?: string;
  primaryColor?: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  slug?: string;
  expectedAddressVersion?: number;
  acknowledgeBrokenLinks?: boolean;
}

export interface UploadedBranding {
  logoUrl: string;
  faviconUrl: string;
}
