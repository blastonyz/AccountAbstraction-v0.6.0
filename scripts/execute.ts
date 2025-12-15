import { ethers } from "ethers";
import EntryPointArtifact from "../node_modules/@account-abstraction/contracts/artifacts/EntryPoint.json";
import AccountArtifact from "../artifacts/contracts/Account.sol/Account.json";
import AccountFactoryArtifact from "../artifacts/contracts/AccountFactory.sol/AccountFactory.json";
import * as dotenv from "dotenv";
dotenv.config();

// Direcciones de contratos desplegados
const PAYMASTER_ADDRESS = "0x72CeB199bc1706A175cc4a0B2809A50Ec856eA0E";
const ENTRYPOINT_ADDRESS = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789"; // EntryPoint v0.6 oficial
const FACTORY_ADDRESS = "0x592966903c10037fD1a97a5655ef2392b24E8d1c"; // Con Account fix
const ALCHEMY_POLICY_ID = process.env.POLICY_ID || ""; // Alchemy Gas Manager Policy

// UserOp formato unpacked para Alchemy Bundler API
type UserOpUnpacked = {
    sender: string;
    nonce: string;
    initCode: string;
    callData: string;
    callGasLimit?: string;
    verificationGasLimit?: string;
    preVerificationGas?: string;
    maxFeePerGas?: string;
    maxPriorityFeePerGas?: string;
    paymasterAndData: string;
    signature: string;
}

async function main() {

    console.log("Executing...");

    // Conectar al proveedor y wallet
    const rpcUrl = process.env.ALCHEMY_ARB_RPC_URL || "http://localhost:8545";

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(process.env.ETH_SEPOLIA_PK || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);


    const entryPoint = new ethers.Contract(ENTRYPOINT_ADDRESS, EntryPointArtifact.abi, wallet);

    const factory = new ethers.Contract(FACTORY_ADDRESS, AccountFactoryArtifact.abi, wallet);

    console.log(' init code');

    // Calcular initCode para usar en el UserOp
    const AccountFactory = new ethers.ContractFactory(AccountFactoryArtifact.abi, AccountFactoryArtifact.bytecode, wallet);

    let initCode = FACTORY_ADDRESS + AccountFactory.interface
        .encodeFunctionData("createAccount", [wallet.address])
        .slice(2);

    console.log(' init code', initCode);
    // Obtener sender address - getSenderAddress SIEMPRE REVIERTE con SenderAddressResult
    let sender;

    try {
        await entryPoint.getSenderAddress(initCode);
    } catch (ex: any) {

        sender = "0x" + ex.data.slice(-40);

    }

    console.log("✅ Sender correcto:", sender);


    const account = new ethers.Contract(sender!, AccountArtifact.abi, provider);

    // Verificar si la cuenta ya existe
    const code = await provider.getCode(sender!);

    // 1) Armas el userOp base SIN firma
    const userOpBase: UserOpUnpacked = {
        sender: sender!,
        nonce: "0x0",
        initCode,
        callData: account.interface.encodeFunctionData(
            "execute"
        ),
        callGasLimit: "0x0",
        verificationGasLimit: "0x0",
        preVerificationGas: "0x0",
        maxFeePerGas: "0x0",
        maxPriorityFeePerGas: "0x0",
        paymasterAndData: "0x",
        signature: "0x" // placeholder
    };



    // Si la cuenta ya existe, NO usar initCode
    if (code !== "0x") {
        initCode = "0x"
    }

    // Verificar balance actual
    const currentBalance = await provider.getBalance(sender!);
    console.log("Account balance:", ethers.formatEther(currentBalance), "ETH");

    const userOpForHash = {
        sender: userOpBase.sender,
        nonce: userOpBase.nonce,
        initCode: userOpBase.initCode,
        callData: userOpBase.callData,
        callGasLimit: userOpBase.callGasLimit,
        verificationGasLimit: userOpBase.verificationGasLimit,
        preVerificationGas: userOpBase.preVerificationGas,
        maxFeePerGas: userOpBase.maxFeePerGas,
        maxPriorityFeePerGas: userOpBase.maxPriorityFeePerGas,
        paymasterAndData: userOpBase.paymasterAndData,
        signature: "0x" // da igual para el hash, pero el struct lo pide
    };


    const userOpHash: string = await entryPoint.getUserOpHash(userOpForHash);

    // 3) Firmás ese hash con la clave del owner (tu wallet EOA)
    const sig = await wallet.signMessage(ethers.getBytes(userOpHash));


    // Crear UserOp inicial (Alchemy completará gas y paymaster)
    const userOp: UserOpUnpacked = {
        sender: sender!,
        nonce: "0x0",
        initCode,
        callData: account.interface.encodeFunctionData("execute"),
        callGasLimit: "0x0",
        verificationGasLimit: "0x0",
        preVerificationGas: "0x0",
        maxFeePerGas: "0x0",
        maxPriorityFeePerGas: "0x0",
        paymasterAndData: "0x",
        signature: sig
    };


    console.log(userOp)
    const response = await provider.send("eth_estimateUserOperationGas",
        [userOp, ENTRYPOINT_ADDRESS]
    )

    console.log(response);
    
    userOp.preVerificationGas = response.preVerificationGas;
    userOp.verificationGasLimit = response.verificationGasLimit;
    userOp.callGasLimit = response.callGasLimit;
      
    const {maxFeePerGas} = await provider.getFeeData()
    userOp.maxFeePerGas = "0x" + maxFeePerGas?.toString(16)

    const maxPriorityFeePerGas = await provider.send("rundler_maxPriorityFeePerGas",[])
    userOp.maxPriorityFeePerGas = maxPriorityFeePerGas


      const newUserOpHash: string = await entryPoint.getUserOpHash(userOp);

    // 3) Firmás ese hash con la clave del owner (tu wallet EOA)
    const newsig = await wallet.signMessage(ethers.getBytes(newUserOpHash));

    const finalUserOp = {
        ...userOp,
        signature: newsig
    }

    const opHash = await provider.send("eth_sendUserOperation",[
        finalUserOp,
        ENTRYPOINT_ADDRESS
    ]
    )
    console.log("hash: ",opHash);
    
}   


main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});