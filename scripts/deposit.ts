import { ethers } from "ethers";
import EntryPointArtifact from "../node_modules/@account-abstraction/contracts/artifacts/EntryPoint.json";
import * as dotenv from "dotenv";
dotenv.config();

const ENTRYPOINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789";
const PAYMASTER_ADDRESS = "0x1f32Ed3c8493CF53d7afAC33EeB96a4C81133434";

async function main() {
    console.log("🚀 Depositing to EntryPoint...\n");

    const provider = new ethers.JsonRpcProvider(process.env.ALCHEMY_ARB_RPC_URL || process.env.RPC_URL || "http://localhost:8545");
    const wallet = new ethers.Wallet(process.env.ETH_SEPOLIA_PK || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);

    // Verificar balance
    const balance = await provider.getBalance(wallet.address);
    console.log("Wallet balance:", ethers.formatEther(balance), "ETH");

    const depositAmount = ethers.parseEther("0.01"); // Suficiente para operación completa + creación de account

    const entryPoint = new ethers.Contract(ENTRYPOINT_ADDRESS, EntryPointArtifact.abi, wallet);

    const depositTx = await entryPoint.depositTo(
        "0x63e9ba6a139dec56c8b7f7be8bf0cc2735565493",
        { value: ethers.parseEther("0.001") }
    );

    console.log("   Tx enviada:", depositTx.hash);

    const receipt = await depositTx.wait();
    console.log(receipt);

}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});