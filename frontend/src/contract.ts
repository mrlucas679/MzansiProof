export const mzansiProofAbi = [
  'function owner() view returns (address)',
  'function nextClaimId() view returns (uint256)',
  'function approvedVerifiers(address) view returns (bool)',
  'function submitClaim(string skill, string description, string evidenceURI, bytes32 evidenceHash)',
  'function setVerifier(address verifier, bool approved)',
  'function verifyClaim(uint256 claimId)',
  'function rejectClaim(uint256 claimId)',
  'function getClaim(uint256 claimId) view returns (tuple(uint256 id, address claimant, string skill, string description, string evidenceURI, bytes32 evidenceHash, uint8 status, address verifier, uint256 submittedAt, uint256 reviewedAt))',
] as const
