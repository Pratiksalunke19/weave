// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";

/// @notice Mock ERC20 representing the INIT token for testing and local deployment.
contract MockINIT is ERC20 {
    constructor() ERC20("Mock INIT", "INIT") {
        _mint(msg.sender, 1_000_000 ether);
    }

    /// @notice Public mint for testing — anyone can mint tokens.
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}
