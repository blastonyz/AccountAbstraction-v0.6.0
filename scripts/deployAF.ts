import { ethers } from "ethers";
import AccountFactoryArtifact from "../artifacts/contracts/AccountFactory.sol/AccountFactory.json" ;
import * as dotenv from 'dotenv';
dotenv.config()

async function main() {
    console.log("Deploying AccountFactory to Arbitrum Sepolia...");
    
    // Conectar a Arbitrum Sepolia
    const provider = new ethers.JsonRpcProvider("https://sepolia-rollup.arbitrum.io/rpc");
    const privateKey = process.env.ETH_SEPOLIA_PK;
    
    if (!privateKey) {
        throw new Error("PRIVATE_KEY no definida en .env");
    }
    
    const wallet = new ethers.Wallet(privateKey, provider);
    console.log("Deploying from:", wallet.address);
    
    const balance = await provider.getBalance(wallet.address);
    console.log("Balance:", ethers.formatEther(balance), "ETH");
    
    if (balance === 0n) {
        throw new Error("Wallet sin fondos");
    }
    
    // Crear ContractFactory con ABI y bytecode
    const AccountFactory = new ethers.ContractFactory(
        AccountFactoryArtifact.abi,
        AccountFactoryArtifact.bytecode,
        wallet
    );
    
    console.log("Enviando TX...");
    const accountFactory = await AccountFactory.deploy();
    console.log("TX enviada. Esperando confirmación...");
    
    await accountFactory.waitForDeployment();
    const address = await accountFactory.getAddress();
    
    console.log("\n✅ AccountFactory deployed to:", address);
    console.log("Arbiscan:", `https://sepolia.arbiscan.io/address/${address}`);
    console.log("\nActualiza FACTORY_ADDRESS en AccountAbstraction.tsx a:", address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
