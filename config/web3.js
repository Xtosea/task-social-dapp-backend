import { ethers } from "ethers";
import dotenv from "dotenv";
dotenv.config();

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.ADMIN_PRIVATE_KEY, provider);

import rewardDistributorAbi from "../abis/RewardDistributor.json" assert { type: "json" };

export const distributor = new ethers.Contract(
  process.env.DISTRIBUTOR_ADDRESS,
  rewardDistributorAbi.abi,
  wallet
);