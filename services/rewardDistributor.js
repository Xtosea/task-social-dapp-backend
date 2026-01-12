// backend/services/rewardDistributor.js
import { ethers } from "ethers";
import dotenv from "dotenv";
dotenv.config();

const TOKEN_ADDRESS = process.env.TOKEN_ADDRESS;
const DISTRIBUTOR_ADDRESS = process.env.DISTRIBUTOR_ADDRESS;
const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.REWARDER_PRIVATE_KEY;

// Initialize provider and wallet
const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// ERC-20 token contract
const tokenAbi = [
  "function transfer(address to, uint256 amount) public returns (bool)"
];
const token = new ethers.Contract(TOKEN_ADDRESS, tokenAbi, wallet);

/**
 * Off-chain reward (just logs, can be used for testing)
 */
export async function rewardUser(userAddress, points) {
  console.log(`[OFF-CHAIN] Rewarding ${points} TST to ${userAddress}`);
}

/**
 * On-chain reward (actually sends tokens)
 */
export async function rewardUserOnChain(userAddress, points) {
  try {
    const amount = ethers.parseUnits(points.toString(), 18);
    const tx = await token.transfer(userAddress, amount);
    await tx.wait();
    console.log(`[ON-CHAIN] Rewarded ${points} TST to ${userAddress}`);
  } catch (err) {
    console.error("Error rewarding on-chain:", err);
    throw err;
  }
}