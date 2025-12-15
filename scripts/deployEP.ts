import { ethers } from "ethers";
import EntryPointArtifact from "../node_modules/@account-abstraction/contracts/artifacts/EntryPoint.json" ;

async function main() {
    console.log("Deploying EntryPoint...");
    
    // Conectar al proveedor y wallet
    const provider = new ethers.JsonRpcProvider("http://localhost:8545");
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
    
    // Crear ContractFactory con ABI y bytecode
    const EntryPointFactory = new ethers.ContractFactory(
        EntryPointArtifact.abi,
        EntryPointArtifact.bytecode,
        wallet
    );
    
    const entryPoint = await EntryPointFactory.deploy();
    await entryPoint.waitForDeployment();
    
    console.log("EntryPoint deployed to:", await entryPoint.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});