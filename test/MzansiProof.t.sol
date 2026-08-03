// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {MzansiProof} from "../src/MzansiProof.sol";

interface Vm {
    function expectEmit(bool checkTopic1, bool checkTopic2, bool checkTopic3, bool checkData) external;

    function expectRevert(bytes calldata revertData) external;

    function prank(address msgSender) external;

    function warp(uint256 newTimestamp) external;
}

/// @notice Contract-rule tests written directly against Foundry cheatcodes.
contract MzansiProofTest {
    error AssertionFailed();

    event ClaimReviewed(uint256 indexed claimId, address indexed verifier, MzansiProof.ClaimStatus status);
    event ClaimSubmitted(uint256 indexed claimId, address indexed claimant);
    event VerifierUpdated(address indexed verifier, bool approved);

    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    address private constant CLAIMANT = address(0xCA11);
    address private constant REVIEWER = address(0xBEEF);
    address private constant STRANGER = address(0x1234);
    bytes32 private constant EVIDENCE_HASH = keccak256("solar-panel-installation-evidence");

    MzansiProof private registry;

    function setUp() public {
        registry = new MzansiProof();
    }

    function testSubmitClaimStoresPendingClaimAndEmitsEvent() public {
        uint256 submittedAt = block.timestamp;

        vm.expectEmit(true, true, false, false);
        emit ClaimSubmitted(1, CLAIMANT);

        uint256 claimId = _submitClaim(CLAIMANT);
        MzansiProof.SkillClaim memory claim = registry.getClaim(claimId);

        _assertEqual(claim.id, 1);
        _assertEqual(claim.claimant, CLAIMANT);
        _assertEqual(claim.skill, "Solar panel installation");
        _assertEqual(claim.description, "Installed a small residential solar system");
        _assertEqual(claim.evidenceURI, "https://example.com/evidence");
        _assertEqual(claim.evidenceHash, EVIDENCE_HASH);
        _assertEqual(uint256(claim.status), uint256(MzansiProof.ClaimStatus.Pending));
        _assertEqual(claim.verifier, address(0));
        _assertEqual(claim.submittedAt, submittedAt);
        _assertEqual(claim.reviewedAt, 0);
    }

    function testSubmitClaimAssignsUniqueIDs() public {
        uint256 firstClaimId = _submitClaim(CLAIMANT);
        uint256 secondClaimId = _submitClaim(STRANGER);

        _assertEqual(firstClaimId, 1);
        _assertEqual(secondClaimId, 2);
        _assertEqual(registry.nextClaimId(), 3);
    }

    function testSubmitClaimRejectsEmptySkill() public {
        vm.prank(CLAIMANT);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.EmptySkill.selector));
        registry.submitClaim("", "Description", "https://example.com/evidence", EVIDENCE_HASH);
    }

    function testOnlyOwnerCanUpdateVerifier() public {
        vm.prank(STRANGER);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.NotOwner.selector, STRANGER));
        registry.setVerifier(REVIEWER, true);
    }

    function testOwnerCanApproveAndRemoveVerifier() public {
        registry.setVerifier(REVIEWER, true);
        _assertTrue(registry.approvedVerifiers(REVIEWER));

        registry.setVerifier(REVIEWER, false);
        _assertFalse(registry.approvedVerifiers(REVIEWER));
    }

    function testVerifierUpdateEmitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit VerifierUpdated(REVIEWER, true);

        registry.setVerifier(REVIEWER, true);
    }

    function testUnapprovedVerifierCannotReviewClaim() public {
        uint256 claimId = _submitClaim(CLAIMANT);

        vm.prank(REVIEWER);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.NotApprovedVerifier.selector, REVIEWER));
        registry.verifyClaim(claimId);
    }

    function testClaimantCannotReviewOwnClaim() public {
        uint256 claimId = _submitClaim(CLAIMANT);
        registry.setVerifier(CLAIMANT, true);

        vm.prank(CLAIMANT);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.ClaimantCannotReviewOwnClaim.selector, claimId));
        registry.verifyClaim(claimId);
    }

    function testApprovedVerifierCanVerifyClaimAndRecordsReview() public {
        uint256 claimId = _submitClaim(CLAIMANT);
        registry.setVerifier(REVIEWER, true);
        vm.warp(block.timestamp + 1 days);

        vm.prank(REVIEWER);
        vm.expectEmit(true, true, false, true);
        emit ClaimReviewed(claimId, REVIEWER, MzansiProof.ClaimStatus.Verified);
        registry.verifyClaim(claimId);

        MzansiProof.SkillClaim memory claim = registry.getClaim(claimId);
        _assertEqual(uint256(claim.status), uint256(MzansiProof.ClaimStatus.Verified));
        _assertEqual(claim.verifier, REVIEWER);
        _assertEqual(claim.reviewedAt, block.timestamp);
    }

    function testApprovedVerifierCanRejectClaim() public {
        uint256 claimId = _submitClaim(CLAIMANT);
        registry.setVerifier(REVIEWER, true);

        vm.prank(REVIEWER);
        vm.expectEmit(true, true, false, true);
        emit ClaimReviewed(claimId, REVIEWER, MzansiProof.ClaimStatus.Rejected);
        registry.rejectClaim(claimId);

        MzansiProof.SkillClaim memory claim = registry.getClaim(claimId);
        _assertEqual(uint256(claim.status), uint256(MzansiProof.ClaimStatus.Rejected));
    }

    function testClaimCannotBeReviewedTwice() public {
        uint256 claimId = _submitClaim(CLAIMANT);
        registry.setVerifier(REVIEWER, true);

        vm.prank(REVIEWER);
        registry.verifyClaim(claimId);

        vm.prank(REVIEWER);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.ClaimAlreadyReviewed.selector, claimId));
        registry.rejectClaim(claimId);
    }

    function testNonexistentClaimCannotBeReviewed() public {
        registry.setVerifier(REVIEWER, true);

        vm.prank(REVIEWER);
        vm.expectRevert(abi.encodeWithSelector(MzansiProof.ClaimDoesNotExist.selector, 999));
        registry.verifyClaim(999);
    }

    function testGetClaimIdsByUserReturnsSubmissionHistory() public {
        _submitClaim(CLAIMANT);
        _submitClaim(STRANGER);
        _submitClaim(CLAIMANT);

        uint256[] memory claimantClaimIds = registry.getClaimIdsByUser(CLAIMANT);
        _assertEqual(claimantClaimIds.length, 2);
        _assertEqual(claimantClaimIds[0], 1);
        _assertEqual(claimantClaimIds[1], 3);
    }

    function _submitClaim(address claimant) private returns (uint256) {
        vm.prank(claimant);
        registry.submitClaim(
            "Solar panel installation",
            "Installed a small residential solar system",
            "https://example.com/evidence",
            EVIDENCE_HASH
        );
        return registry.nextClaimId() - 1;
    }

    function _assertEqual(uint256 actual, uint256 expected) private pure {
        if (actual != expected) {
            revert AssertionFailed();
        }
    }

    function _assertEqual(address actual, address expected) private pure {
        if (actual != expected) {
            revert AssertionFailed();
        }
    }

    function _assertEqual(bytes32 actual, bytes32 expected) private pure {
        if (actual != expected) {
            revert AssertionFailed();
        }
    }

    function _assertEqual(string memory actual, string memory expected) private pure {
        if (keccak256(bytes(actual)) != keccak256(bytes(expected))) {
            revert AssertionFailed();
        }
    }

    function _assertTrue(bool value) private pure {
        if (!value) {
            revert AssertionFailed();
        }
    }

    function _assertFalse(bool value) private pure {
        if (value) {
            revert AssertionFailed();
        }
    }
}
