// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title MzansiProof
/// @notice Records community-reviewed claims of practical skills and experience.
contract MzansiProof {
    /// @notice The review state of a submitted skill claim.
    enum ClaimStatus {
        Pending,
        Verified,
        Rejected
    }

    /// @notice The on-chain record for one skill claim.
    struct SkillClaim {
        uint256 id;
        address claimant;
        string skill;
        string description;
        string evidenceURI;
        bytes32 evidenceHash;
        ClaimStatus status;
        address verifier;
        uint256 submittedAt;
        uint256 reviewedAt;
    }

    /// @notice Address that administers the approved-verifier list.
    address public immutable owner;

    /// @notice ID to assign to the next submitted claim.
    uint256 public nextClaimId;

    /// @notice Whether an address may review claims.
    mapping(address verifier => bool approved) public approvedVerifiers;

    /// @dev Claim records are private; a read function will expose individual claims.
    mapping(uint256 claimId => SkillClaim claim) private claims;

    /// @dev Supports claim-history lookup without scanning every claim.
    mapping(address claimant => uint256[] claimIds) private claimIdsByUser;

    /// @notice Emitted after a claimant creates a skill claim.
    event ClaimSubmitted(uint256 indexed claimId, address indexed claimant);

    /// @notice Emitted after an approved verifier accepts or rejects a claim.
    event ClaimReviewed(uint256 indexed claimId, address indexed verifier, ClaimStatus status);

    /// @notice Emitted when the owner adds or removes a verifier.
    event VerifierUpdated(address indexed verifier, bool approved);

    /// @notice Sets the deployer as the administrator of verifier permissions.
    constructor() {
        owner = msg.sender;
    }
}
