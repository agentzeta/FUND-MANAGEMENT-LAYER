// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

// Simulation only. No deposits, approvals or external asset calls.
contract Mandate {
    address public owner = msg.sender;
    address public manager;
    uint256 public epoch;
    uint256 public expiry;
    bool public frozen;
    uint256 public gamma = 400;

    function appoint(address next, uint256 until) external {
        require(msg.sender == owner);
        manager = next;
        expiry = until;
        epoch++;
    }

    function freeze(bool flag) external {
        require(msg.sender == owner);
        frozen = flag;
    }

    function increaseGamma(uint256 version, uint256 amount) external {
        require(msg.sender == manager && version == epoch);
        require(!frozen && block.timestamp < expiry);
        require(amount > 0 && gamma + amount <= 500);
        gamma += amount;
    }
}
