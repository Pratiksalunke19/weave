// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {FlINIT} from "./FlINIT.sol";

contract WeaveVault {
    FlINIT public immutable flINIT;
    IERC20 public immutable INIT;
    address public keeper;

    mapping(address => uint256) public shares;
    uint256 public totalShares;
    uint256 public totalAssets;

    struct VaultPosition {
        bytes32 minitiaId;
        string minitiaName;
        string strategy;
        uint256 allocatedInit;
        uint256 currentApy;
        uint256 lastActivityAt;
        uint256 esInitPending;
        bool esInitVesting;
        string riskLevel;
    }

    mapping(bytes32 => VaultPosition) public positions;

    struct WithdrawalRequest {
        uint256 initAmount;
        uint256 unlockTime;
    }
    mapping(address => WithdrawalRequest[]) public withdrawalRequests;

    event Deposit(address indexed user, uint256 initAmount, uint256 shares);
    event Withdraw(address indexed user, uint256 shares);
    event Compound(
        uint256 timestamp, uint256 totalRewardsClaimed, uint256 esInitConverted, uint256 newSharePrice, uint256 gasSpent
    );

    modifier onlyKeeper() {
        require(msg.sender == keeper, "Not keeper");
        _;
    }

    constructor(address _initToken, address _keeper) {
        INIT = IERC20(_initToken);
        flINIT = new FlINIT(address(this));
        keeper = _keeper;
    }

    function deposit(uint256 initAmount) external returns (uint256) {
        require(initAmount > 0, "Zero deposit");

        uint256 sharesToMint;
        if (totalShares == 0) {
            sharesToMint = initAmount;
        } else {
            sharesToMint = (initAmount * totalShares) / totalAssets;
        }

        // Ensure Vault is approved to spend user's INIT
        require(INIT.transferFrom(msg.sender, address(this), initAmount), "Transfer failed");

        shares[msg.sender] += sharesToMint;
        totalShares += sharesToMint;
        totalAssets += initAmount;

        flINIT.mint(msg.sender, sharesToMint);

        emit Deposit(msg.sender, initAmount, sharesToMint);
        return sharesToMint;
    }

    function withdraw(uint256 _shares) external {
        require(_shares > 0, "Zero withdraw");
        require(shares[msg.sender] >= _shares, "Insufficient shares");

        uint256 initAmount = (_shares * totalAssets) / totalShares;

        shares[msg.sender] -= _shares;
        totalShares -= _shares;
        totalAssets -= initAmount;

        flINIT.burn(msg.sender, _shares);

        withdrawalRequests[msg.sender].push(
            WithdrawalRequest({initAmount: initAmount, unlockTime: block.timestamp + 21 days})
        );

        emit Withdraw(msg.sender, _shares);
    }

    function claimWithdrawal() external {
        uint256 totalClaimable = 0;
        WithdrawalRequest[] storage requests = withdrawalRequests[msg.sender];

        for (uint256 i = requests.length; i > 0; i--) {
            if (block.timestamp >= requests[i - 1].unlockTime) {
                totalClaimable += requests[i - 1].initAmount;
                requests[i - 1] = requests[requests.length - 1];
                requests.pop();
            }
        }

        require(totalClaimable > 0, "No claimable INIT");
        require(INIT.transfer(msg.sender, totalClaimable), "Transfer failed");
    }

    function compound() external onlyKeeper {
        // Mock compound logic for MVP
        // In reality, this claims rewards across minitias and swaps esINIT -> INIT
        uint256 mockRewards = totalAssets / 100; // 1% mock yield increase
        totalAssets += mockRewards;

        // Note: For mock testing, the vault assumes it magically received INIT tokens.
        // In production, the actual INIT balance of this contract would increase.

        emit Compound(block.timestamp, mockRewards, mockRewards, sharePrice(), 0);
    }

    function rebalance(bytes32[] calldata minitiaIds, uint256[] calldata weights) external onlyKeeper {
        // Logic to rebalance across Minitias
    }

    function sharePrice() public view returns (uint256) {
        if (totalShares == 0) return 1e18;
        return (totalAssets * 1e18) / totalShares;
    }
}
