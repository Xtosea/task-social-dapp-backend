// checkWallet.js
import 'dotenv/config'; // loads .env automatically
import { Wallet, JsonRpcProvider, formatEther } from 'ethers';

async function main() {
  try {
    // Check if environment variables are set
    const { REWARDER_PRIVATE_KEY, RPC_URL } = process.env;

    if (!REWARDER_PRIVATE_KEY || !RPC_URL) {
      console.error("❌ REWARDER_PRIVATE_KEY or RPC_URL is not set in .env");
      process.exit(1);
    }

    // Connect to provider
    const provider = new JsonRpcProvider(RPC_URL);

    // Create wallet and connect it to provider
    const wallet = new Wallet(REWARDER_PRIVATE_KEY, provider);

    // Print wallet address
    console.log("Wallet address:", wallet.address);

    // Fetch ETH balance
    const balance = await provider.getBalance(wallet.address);
    console.log("ETH Balance:", formatEther(balance), "ETH");
  } catch (err) {
    console.error("Error:", err.message);
  }
}

main();