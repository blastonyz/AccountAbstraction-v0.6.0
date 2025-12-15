// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@account-abstraction/contracts/interfaces/IAccount.sol";
import "@account-abstraction/contracts/interfaces/UserOperation.sol";
import "@account-abstraction/contracts/core/EntryPoint.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/Create2.sol";

contract Account is IAccount {
    address public owner;
    uint256 public count;
   

    constructor(address _owner) {
        owner = _owner; 
    }

    function validateUserOp(
        UserOperation calldata userOp, 
        bytes32 userOpHash,
        uint256 
    ) external view  returns (uint256 validationData) {
       
        
        bytes32 hash = ECDSA.toEthSignedMessageHash(userOpHash);
        address recovered = ECDSA.recover(hash, userOp.signature);
        
        return owner == recovered ? 0 : 1;
    }
    
    function execute() public  {
        count++;
    }

}