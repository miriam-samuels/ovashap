export const MERCHANT_SIGNUP_INVITATION_QUERY = `
query MerchantSignupInvitation($token: String!) {
  merchantSignupInvitation(token: $token) {
    valid
  }
}
`;

export const SIGNUP_LEGAL_POLICY_QUERY = `
query SignupLegalPolicy($audience: SignupAudience!) {
  signupLegalPolicy(audience: $audience) {
    mode
    canRegister
    fingerprint
    documents {
      id
      label
      url
    }
  }
}
`;

export const REGISTER_MERCHANT_MUTATION = `
mutation RegisterMerchant($input: MerchantRegistration!) {
  registerMerchant(input: $input) {
    token
    merchantSlug
  }
}
`;

export const REQUEST_VERIFICATION_CODE_MUTATION = `
mutation RequestVerificationCode {
  requestVerificationCode {
    id
    expiresAt
    resendAt
  }
}
`;

export const VERIFY_EMAIL_CODE_MUTATION = `
mutation VerifyEmailCode($input: CodeProof!) {
  verifyEmailCode(input: $input)
}
`;

const SETUP_FIELDS = `
  step
  deferred
  version
  name
  primaryColor
  logoUrl
  faviconUrl
  slug
  addressVersion
  merchantStatus
`;

export const MERCHANT_SETUP_QUERY = `
query MerchantSetup {
  merchantSetup {${SETUP_FIELDS}}
}
`;

export const SAVE_MERCHANT_SETUP_STEP_MUTATION = `
mutation SaveMerchantSetupStep($input: MerchantSetupInput!) {
  saveMerchantSetupStep(input: $input) {${SETUP_FIELDS}}
}
`;

export const STOREFRONT_SLUG_AVAILABILITY_QUERY = `
query StorefrontSlugAvailability($slug: String!) {
  storefrontSlugAvailability(slug: $slug) {
    slug
    available
  }
}
`;
