import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable, defineConfig } from "hardhat/config";
import * as dotenv from "dotenv";
dotenv.config();

const privateKey = process.env.ETH_SEPOLIA_PK;
if (!privateKey) {
  throw new Error("PRIVATE_KEY is not set");
}

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 1000,
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: process.env.RPC_URL as string,
      accounts: [privateKey],
    },
    arbitrumSepolia: {
      type: "http",
      chainType: "op", // Arbitrum es L2
      url: process.env.ALCHEMY_ARB_RPC_URL as string,
      accounts: [privateKey],
    },
  },
});
