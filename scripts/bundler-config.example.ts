/**
 * 🌐 Configuración de Bundlers para ERC-4337
 * 
 * Este archivo muestra ejemplos de cómo conectarse a diferentes bundlers.
 * Copia este archivo como bundler-config.ts y agrega tus API keys.
 */

import { ethers } from "ethers";

// ==========================================
// 🔑 API KEYS (¡No subir a GitHub!)
// ==========================================
// Obtén tus API keys de:
// - Alchemy: https://dashboard.alchemy.com/
// - Stackup: https://app.stackup.sh/
// - Pimlico: https://dashboard.pimlico.io/

const ALCHEMY_API_KEY = "QO9VEoGt2J53QdbHsiJzZzmJLNdhqj_r";
const STACKUP_API_KEY = "YOUR-STACKUP-API-KEY";
const PIMLICO_API_KEY = "YOUR-PIMLICO-API-KEY";

// ==========================================
// 📡 BUNDLER ENDPOINTS
// ==========================================

export const BUNDLER_CONFIGS = {
    // Alchemy Bundler
    alchemy_sepolia: {
        name: "Alchemy Sepolia",
        rpcUrl: `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
        entryPoint: "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789", // EntryPoint v0.6
        chainId: 11155111,
        explorer: "https://sepolia.etherscan.io"
    },
    
    alchemy_polygon_mumbai: {
        name: "Alchemy Polygon Mumbai",
        rpcUrl: `https://polygon-mumbai.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
        entryPoint: "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789",
        chainId: 80001,
        explorer: "https://mumbai.polygonscan.com"
    },

    // Stackup Bundler
    stackup_sepolia: {
        name: "Stackup Sepolia",
        rpcUrl: `https://api.stackup.sh/v1/node/${STACKUP_API_KEY}`,
        entryPoint: "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789",
        chainId: 11155111,
        explorer: "https://sepolia.etherscan.io"
    },

    // Pimlico Bundler
    pimlico_sepolia: {
        name: "Pimlico Sepolia",
        rpcUrl: `https://api.pimlico.io/v1/sepolia/rpc?apikey=${PIMLICO_API_KEY}`,
        entryPoint: "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789",
        chainId: 11155111,
        explorer: "https://sepolia.etherscan.io"
    },

    // Local Hardhat (para testing)
    local_hardhat: {
        name: "Local Hardhat",
        rpcUrl: "http://localhost:8545",
        entryPoint: "0x5FbDB2315678afecb367f032d93F642f64180aa3", // Desplegado localmente
        chainId: 31337,
        explorer: null
    }
};

// ==========================================
// 🛠️ HELPER FUNCTIONS
// ==========================================

/**
 * Crear provider conectado al bundler
 */
export function createBundlerProvider(config: keyof typeof BUNDLER_CONFIGS) {
    const bundlerConfig = BUNDLER_CONFIGS[config];
    const provider = new ethers.JsonRpcProvider(bundlerConfig.rpcUrl);
    return { provider, config: bundlerConfig };
}

/**
 * Verificar si el bundler está disponible
 */
export async function checkBundlerAvailability(config: keyof typeof BUNDLER_CONFIGS) {
    try {
        const { provider, config: bundlerConfig } = createBundlerProvider(config);
        
        console.log(`\n🔍 Checking ${bundlerConfig.name}...`);
        
        // Test 1: Conexión básica
        const blockNumber = await provider.getBlockNumber();
        console.log(`✅ Connected! Latest block: ${blockNumber}`);
        
        // Test 2: Verificar métodos de bundler
        try {
            const chainId = await provider.send("eth_chainId", []);
            console.log(`✅ Chain ID: ${chainId}`);
        } catch (e) {
            console.log(`⚠️  eth_chainId not supported`);
        }
        
        // Test 3: Verificar si soporta UserOperations
        try {
            const supportedEntryPoints = await provider.send("eth_supportedEntryPoints", []);
            console.log(`✅ Supported EntryPoints:`, supportedEntryPoints);
        } catch (e: any) {
            console.log(`⚠️  eth_supportedEntryPoints not supported: ${e.message}`);
        }
        
        return true;
    } catch (error: any) {
        console.log(`❌ Connection failed: ${error.message}`);
        return false;
    }
}

/**
 * Obtener configuración recomendada según red
 */
export function getRecommendedConfig(chainId: number): keyof typeof BUNDLER_CONFIGS | null {
    switch (chainId) {
        case 11155111: // Sepolia
            return "alchemy_sepolia";
        case 80001: // Polygon Mumbai
            return "alchemy_polygon_mumbai";
        case 31337: // Hardhat
            return "local_hardhat";
        default:
            return null;
    }
}

// ==========================================
// 📝 EJEMPLO DE USO
// ==========================================

async function example() {
    // 1. Seleccionar bundler
    const bundlerKey = "alchemy_sepolia";
    
    // 2. Crear provider
    const { provider, config } = createBundlerProvider(bundlerKey);
    
    console.log(`📡 Connecting to ${config.name}...`);
    console.log(`   RPC: ${config.rpcUrl}`);
    console.log(`   EntryPoint: ${config.entryPoint}`);
    
    // 3. Verificar disponibilidad
    await checkBundlerAvailability(bundlerKey);
    
    // 4. Usar el provider en tu script
    // const entryPoint = new ethers.Contract(config.entryPoint, EntryPointAbi, provider);
    // ... resto de tu código
}

// Descomentar para probar:
// example().catch(console.error);

// ==========================================
// 🔒 SEGURIDAD
// ==========================================

/**
 * ⚠️ IMPORTANTE:
 * 
 * 1. NUNCA subas este archivo con tus API keys reales a GitHub
 * 2. Agrega bundler-config.ts a .gitignore
 * 3. Usa variables de entorno en producción:
 * 
 *    const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY || "";
 * 
 * 4. Para testing local, usa el bundler local o testnets
 */

export default BUNDLER_CONFIGS;

