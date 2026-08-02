// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title MzansiProof
/// @notice Records community-reviewed claims of practical skills and experience.
contract MzansiProof {
    error ClaimAlreadyReviewed(uint256 claimId);
    error ClaimDoesNotExist(uint256 claimId);
    error ClaimantCannotReviewOwnClaim(uint256 claimId);
    error EmptySkill();
    error NotApprovedVerifier(address account);
    error NotOwner(address account);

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

    /// @dev Restricts verifier administration to the contract owner.
    modifier onlyOwner() {
        if (msg.sender != owner) {
            revert NotOwner(msg.sender);
        }
        _;
    }

    /// @dev Restricts claim reviews to explicitly approved verifiers.
    modifier onlyApprovedVerifier() {
        if (!approvedVerifiers[msg.sender]) {
            revert NotApprovedVerifier(msg.sender);
        }
        _;
    }

    /// @notice Sets the deployer as the administrator of verifier permissions.
    constructor() {
        owner = msg.sender;
        nextClaimId = 1;
    }

    /// @notice Creates a pending skill claim linked to an external evidence source.
    /// @param skill Name of the skill or practical experience being claimed.
    /// @param description Short explanation of the claimant's practical work.
    /// @param evidenceURI Public URL where a verifier can inspect the evidence.
    /// @param evidenceHash Hash of the evidence at the time of submission.
    function submitClaim(
        string calldata skill,
        string calldata description,
        string calldata evidenceURI,
        bytes32 evidenceHash
    ) external {
        if (bytes(skill).length == 0) {
            revert EmptySkill();
        }

        uint256 claimId = nextClaimId;
        claims[claimId] = SkillClaim({
            id: claimId,
            claimant: msg.sender,
            skill: skill,
            description: description,
            evidenceURI: evidenceURI,
            evidenceHash: evidenceHash,
            status: ClaimStatus.Pending,
            verifier: address(0),
            submittedAt: block.timestamp,
            reviewedAt: 0
        });
        claimIdsByUser[msg.sender].push(claimId);
        nextClaimId = claimId + 1;

        emit ClaimSubmitted(claimId, msg.sender);
    }

    /// @notice Adds or removes an address from the approved verifier list.
    /// @param verifier Address whose verifier permission will change.
    /// @param approved Whether the address may review claims.
    function setVerifier(address verifier, bool approved) external onlyOwner {
        approvedVerifiers[verifier] = approved;
        emit VerifierUpdated(verifier, approved);
    }

    /// @notice Marks a pending claim as verified.
    /// @param claimId Identifier of the claim to approve.
    function verifyClaim(uint256 claimId) external onlyApprovedVerifier {
        _reviewClaim(claimId, ClaimStatus.Verified);
    }

    /// @notice Marks a pending claim as rejected.
    /// @param claimId Identifier of the claim to reject.
    function rejectClaim(uint256 claimId) external onlyApprovedVerifier {
        _reviewClaim(claimId, ClaimStatus.Rejected);
    }

    /// @notice Returns one skill claim by its ID.
    /// @param claimId Identifier of the requested claim.
    /// @return The complete on-chain claim record.
    function getClaim(uint256 claimId) external view returns (SkillClaim memory) {
        _requireExistingClaim(claimId);
        return claims[claimId];
    }

    /// @notice Returns the claim IDs submitted by one wallet address.
    /// @param user Wallet address whose claim history is requested.
    /// @return Claim IDs in submission order.
    function getClaimIdsByUser(address user) external view returns (uint256[] memory) {
        return claimIdsByUser[user];
    }

    /// @dev Applies a verifier's final decision after enforcing review invariants.
    function _reviewClaim(uint256 claimId, ClaimStatus status) private {
        _requireExistingClaim(claimId);

        SkillClaim storage claim = claims[claimId];
        if (claim.claimant == msg.sender) {
            revert ClaimantCannotReviewOwnClaim(claimId);
        }
        if (claim.status != ClaimStatus.Pending) {
            revert ClaimAlreadyReviewed(claimId);
        }

        claim.status = status;
        claim.verifier = msg.sender;
        claim.reviewedAt = block.timestamp;

        emit ClaimReviewed(claimId, msg.sender, status);
    }

    /// @dev Reverts when an ID was never assigned to a submitted claim.
    function _requireExistingClaim(uint256 claimId) private view {
        if (claimId == 0 || claimId >= nextClaimId) {
            revert ClaimDoesNotExist(claimId);
        }
    }
}
