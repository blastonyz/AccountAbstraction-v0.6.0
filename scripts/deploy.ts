import { ethers } from "ethers";
import AccountFactoryArtifact from "../artifacts/contracts/AccountFactory.sol/AccountFactory.json";
import PaymasterArtifact from "../artifacts/contracts/Paymaster.sol/Paymaster.json";
import * as dotenv from "dotenv";
dotenv.config();


const ENTRYPOINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789";


async function main() {
    console.log("🚀 Deploying contracts...\n");
    
    const provider = new ethers.JsonRpcProvider(process.env.ALCHEMY_ARB_RPC_URL || "http://localhost:8545");
    const wallet = new ethers.Wallet(
        process.env.ETH_SEPOLIA_PK || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", 
        provider
    );


    // 2. Deploy Paymaster
    console.log("\n2. Deploying Paymaster...");
    const PaymasterFactory = new ethers.ContractFactory(
        PaymasterArtifact.abi,
        PaymasterArtifact.bytecode,
        wallet
    );
    const paymaster = await PaymasterFactory.deploy();
    await paymaster.waitForDeployment();
    const paymasterAddress = await paymaster.getAddress();
    console.log("✅ Paymaster deployed to:", paymasterAddress);

    // 3. Deploy AccountFactory
    console.log("\n3. Deploying AccountFactory...");
    const AccountFactoryFactory = new ethers.ContractFactory(
        AccountFactoryArtifact.abi,
        AccountFactoryArtifact.bytecode,
        wallet
    );
    const accountFactory = await AccountFactoryFactory.deploy();
    await accountFactory.waitForDeployment();
    const accountFactoryAddress = await accountFactory.getAddress();
    console.log("✅ AccountFactory deployed to:", accountFactoryAddress);

    console.log("\n📝 Summary:");
    console.log("EntryPoint:", ENTRYPOINT_ADDRESS);
    console.log("Paymaster:", paymasterAddress);
    console.log("AccountFactory:", accountFactoryAddress);
    console.log("\n✅ All contracts deployed successfully");

}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});