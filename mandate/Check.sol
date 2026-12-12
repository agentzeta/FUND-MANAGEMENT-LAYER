// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;
import "./Mandate.sol";

contract Check {
    function run() external {
        Mandate m = new Mandate();
        m.appoint(address(this),type(uint256).max);
        m.increaseGamma(1,50);
        require(m.gamma()==450);
        try m.increaseGamma(1,51) { revert(); } catch {}
        m.appoint(address(this),type(uint256).max);
        try m.increaseGamma(1,10) { revert(); } catch {}
        m.freeze(true);
        try m.increaseGamma(2,10) { revert(); } catch {}
        m.freeze(false);
        m.appoint(address(this),0);
        try m.increaseGamma(3,10) { revert(); } catch {}
        require(m.gamma()==450);
    }
}
