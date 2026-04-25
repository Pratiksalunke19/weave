// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {MockINIT} from "../src/MockINIT.sol";
import {WeaveVault} from "../src/WeaveVault.sol";
import {FlINIT} from "../src/FlINIT.sol";

contract DeployWeave is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy MockINIT (acts as the INIT deposit token)
        MockINIT initToken = new MockINIT();
        console.log("MockINIT deployed at:", address(initToken));

        // 2. Deploy WeaveVault (keeper = deployer for MVP)
        address deployer = vm.addr(deployerPrivateKey);
        WeaveVault vault = new WeaveVault(address(initToken), deployer);
        console.log("WeaveVault deployed at:", address(vault));

        // 3. Log the auto-created FlINIT address
        FlINIT flInit = vault.flINIT();
        console.log("FlINIT deployed at:", address(flInit));

        vm.stopBroadcast();
    }
}
