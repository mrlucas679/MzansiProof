// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {MzansiProof} from "../src/MzansiProof.sol";

interface Vm {
    function startBroadcast() external;

    function stopBroadcast() external;
}

/// @notice Deploys MzansiProof using the account supplied to Forge at runtime.
contract DeployMzansiProof {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    /// @notice Deploys a new registry and returns its contract address.
    function run() external returns (MzansiProof registry) {
        vm.startBroadcast();
        registry = new MzansiProof();
        vm.stopBroadcast();
    }
}
