const ATTEMPT_FIELDS = `
  id
  merchantId
  merchantName
  attempt
  previousAttemptId
  businessName
  registrationType
  registrationNumber
  registrationDate
  registeredAddress
  directorName
  identityType
  identityMasked
  status
  providerStatus
  providerReference
  providerCheckedAt
  adminStatus
  adminReviewedAt
  rejectionReason
  version
  simulated
  createdAt
`;

const DETAIL_FIELDS = `${ATTEMPT_FIELDS}
  certificate {
    id
    name
    mime
    size
    downloadPath
  }
  providerChecks {
    registrationMatch
    businessNameMatch
    directorIdentityMatch
  }
`;

export const KYB_REVIEW_QUEUE_QUERY = `
query KybReviewQueue($filter: KybReviewFilter, $first: Int) {
  kybReviewQueue(filter: $filter, first: $first) {
    nodes {${ATTEMPT_FIELDS}}
    counts {
      all
      inReview
      verified
      rejected
    }
  }
}
`;

export const KYB_ATTEMPT_QUERY = `
query KybAttempt($id: ID!) {
  kybAttempt(id: $id) {${DETAIL_FIELDS}}
}
`;

export const KYB_ATTEMPTS_QUERY = `
query KybAttempts($merchantId: ID, $first: Int) {
  kybAttempts(merchantId: $merchantId, first: $first) {${ATTEMPT_FIELDS}}
}
`;

export const REVIEW_KYB_MUTATION = `
mutation ReviewKyb($input: ReviewKyb!) {
  reviewKyb(input: $input) {${DETAIL_FIELDS}}
}
`;

export const REVEAL_KYB_IDENTITY_MUTATION = `
mutation RevealKybIdentity($attemptId: ID!) {
  revealKybIdentity(attemptId: $attemptId)
}
`;
