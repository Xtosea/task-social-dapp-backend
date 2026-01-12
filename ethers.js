import express from "express";
import { ethers } from "ethers";
import RewardDistributorABI from "./abis/RewardDistributor.json";

const app = express();
app.use(express.json());

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.REWARDER_PRIVATE_KEY, provider);
const distributor = new ethers.Contract(process.env.DISTRIBUTOR_ADDRESS, RewardDistributorABI, wallet);

app.post("/claim", async (req, res) => {
  const { userAddress, taskId } = req.body;

  // 1) verify task (pseudo)
  const verified = await verifyTask(taskId, userAddress);
  if (!verified) return res.status(400).json({ error: "Task not verified" });

  // 2) compute reward amount (example: 10 TST)
  const amount = ethers.parseUnits("10", 18);

  try {
    const tx = await distributor.distribute(userAddress, amount, `task:${taskId}`);
    const receipt = await tx.wait();
    res.json({ success: true, txHash: receipt.transactionHash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "distribute failed" });
  }
});

async function verifyTask(taskId, userAddress) {
  // Insert your verification: check DB, ensure not already claimed, validate proofs, etc.
  return true;
}

app.listen(3000);