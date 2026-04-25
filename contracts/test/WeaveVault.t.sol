// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {WeaveVault} from "../src/WeaveVault.sol";
import {FlINIT} from "../src/FlINIT.sol";
import {MockINIT} from "../src/MockINIT.sol";

contract WeaveVaultTest is Test {
    WeaveVault public vault;
    MockINIT public initToken;
    FlINIT public flInitToken;

    address public deployer = makeAddr("deployer");
    address public keeper = makeAddr("keeper");
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");

    function setUp() public {
        vm.startPrank(deployer);
        initToken = new MockINIT();
        vault = new WeaveVault(address(initToken), keeper);
        flInitToken = vault.flINIT();

        // Fund users with INIT tokens
        initToken.mint(alice, 1000 ether);
        initToken.mint(bob, 1000 ether);
        vm.stopPrank();
    }

    // ─── Deposit Tests ──────────────────────────────────────────

    function test_deposit_firstDeposit() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        uint256 shares = vault.deposit(100 ether);
        vm.stopPrank();

        assertEq(shares, 100 ether, "First deposit: shares should equal amount");
        assertEq(vault.totalShares(), 100 ether);
        assertEq(vault.totalAssets(), 100 ether);
        assertEq(vault.shares(alice), 100 ether);
        assertEq(flInitToken.balanceOf(alice), 100 ether);
        assertEq(vault.sharePrice(), 1e18, "Initial share price should be 1:1");
    }

    function test_deposit_secondDepositorAtParity() public {
        // Alice deposits first
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        // Bob deposits same amount at same share price
        vm.startPrank(bob);
        initToken.approve(address(vault), 100 ether);
        uint256 bobShares = vault.deposit(100 ether);
        vm.stopPrank();

        assertEq(bobShares, 100 ether, "Same price, same shares");
        assertEq(vault.totalShares(), 200 ether);
        assertEq(vault.totalAssets(), 200 ether);
    }

    function test_deposit_afterCompound_fewerShares() public {
        // Alice deposits
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        // Keeper compounds — share price increases
        vm.prank(keeper);
        vault.compound();

        uint256 priceAfterCompound = vault.sharePrice();
        assertTrue(priceAfterCompound > 1e18, "Share price should increase after compound");

        // Bob deposits after compound — gets fewer shares per INIT
        vm.startPrank(bob);
        initToken.approve(address(vault), 100 ether);
        uint256 bobShares = vault.deposit(100 ether);
        vm.stopPrank();

        assertTrue(bobShares < 100 ether, "Bob should receive fewer shares after compound");
    }

    function test_deposit_zeroReverts() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vm.expectRevert("Zero deposit");
        vault.deposit(0);
        vm.stopPrank();
    }

    // ─── Share Price Tests ──────────────────────────────────────

    function test_sharePrice_initiallyOne() public view {
        assertEq(vault.sharePrice(), 1e18);
    }

    function test_sharePrice_increasesAfterCompound() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        uint256 priceBefore = vault.sharePrice();

        vm.prank(keeper);
        vault.compound();

        uint256 priceAfter = vault.sharePrice();
        assertTrue(priceAfter > priceBefore, "Price must increase after compound");
    }

    function test_sharePrice_multipleCompounds() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        uint256 prevPrice = vault.sharePrice();
        for (uint256 i = 0; i < 5; i++) {
            vm.prank(keeper);
            vault.compound();
            uint256 newPrice = vault.sharePrice();
            assertTrue(newPrice > prevPrice, "Price must be monotonically increasing");
            prevPrice = newPrice;
        }
    }

    // ─── Withdraw Tests ─────────────────────────────────────────

    function test_withdraw_createsRequest() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vault.withdraw(50 ether);
        vm.stopPrank();

        assertEq(vault.shares(alice), 50 ether);
        assertEq(vault.totalShares(), 50 ether);
        assertEq(vault.totalAssets(), 50 ether);
        assertEq(flInitToken.balanceOf(alice), 50 ether, "flINIT should be burned on withdraw");
    }

    function test_withdraw_insufficientSharesReverts() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);

        vm.expectRevert("Insufficient shares");
        vault.withdraw(200 ether);
        vm.stopPrank();
    }

    function test_withdraw_zeroReverts() public {
        vm.prank(alice);
        vm.expectRevert("Zero withdraw");
        vault.withdraw(0);
    }

    // ─── Claim Withdrawal Tests ─────────────────────────────────

    function test_claimWithdrawal_afterUnbonding() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vault.withdraw(100 ether);
        vm.stopPrank();

        // Try claiming before unbonding period
        vm.prank(alice);
        vm.expectRevert("No claimable INIT");
        vault.claimWithdrawal();

        // Fast-forward 21 days
        vm.warp(block.timestamp + 21 days);

        uint256 balanceBefore = initToken.balanceOf(alice);
        vm.prank(alice);
        vault.claimWithdrawal();
        uint256 balanceAfter = initToken.balanceOf(alice);

        assertEq(balanceAfter - balanceBefore, 100 ether, "Should receive full INIT back");
    }

    // ─── Compound / Keeper Tests ────────────────────────────────

    function test_compound_onlyKeeper() public {
        vm.prank(alice);
        vm.expectRevert("Not keeper");
        vault.compound();
    }

    function test_compound_increasesTotalAssets() public {
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        uint256 assetsBefore = vault.totalAssets();
        vm.prank(keeper);
        vault.compound();

        assertTrue(vault.totalAssets() > assetsBefore, "Assets must increase");
        assertEq(vault.totalShares(), 100 ether, "Shares unchanged after compound");
    }

    // ─── Integration: Full lifecycle ────────────────────────────

    function test_fullLifecycle() public {
        // 1. Alice deposits 100 INIT
        vm.startPrank(alice);
        initToken.approve(address(vault), 100 ether);
        vault.deposit(100 ether);
        vm.stopPrank();

        assertEq(vault.sharePrice(), 1e18);

        // 2. Compound runs — price goes up
        vm.prank(keeper);
        vault.compound();
        uint256 priceAfter1 = vault.sharePrice();
        assertTrue(priceAfter1 > 1e18);

        // 3. Bob deposits 50 INIT (gets fewer shares since price > 1)
        vm.startPrank(bob);
        initToken.approve(address(vault), 50 ether);
        uint256 bobShares = vault.deposit(50 ether);
        vm.stopPrank();

        assertTrue(bobShares < 50 ether);

        // 4. Another compound
        vm.prank(keeper);
        vault.compound();
        uint256 priceAfter2 = vault.sharePrice();
        assertTrue(priceAfter2 > priceAfter1);

        // 5. Alice withdraws half her shares
        uint256 aliceShares = vault.shares(alice);
        vm.prank(alice);
        vault.withdraw(aliceShares / 2);

        // 6. Wait 21 days and claim
        vm.warp(block.timestamp + 21 days);
        vm.prank(alice);
        vault.claimWithdrawal();

        // Alice should have received more than 50 INIT (since price > 1)
        uint256 aliceInitBalance = initToken.balanceOf(alice);
        // Alice started with 1000, deposited 100, should get back > 50 from half-withdraw
        assertTrue(aliceInitBalance > 900 ether + 50 ether, "Alice should profit from compound");
    }
}
