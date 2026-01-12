import 'dotenv/config';
import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';

// Read ABI JSON manually
const abiPath = path.resolve('./abis/RewardDistributor.json');
const RewardDistributorABI = JSON.parse(fs.readFileSync(abiPath, 'utf-8'));

// Config
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.REWARDER_PRIVATE_KEY, provider);
const distributorAddress = process.env.DISTRIBUTOR_ADDRESS;
const distributor = new ethers.Contract(distributorAddress, RewardDistributorABI.abi, wallet);

async function main() {
  console.log('Wallet address:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('ETH balance:', ethers.formatEther(balance));

  if (balance < 0.001) {
    console.error('Insufficient ETH balance for gas!');
    return;
  }

  // Example reward
  const testRecipient = wallet.address;
  const testAmount = '0.01'; // token units
  const testTag = 'test:rewardFlow';

  try {
    console.log(`Sending ${testAmount} tokens to ${testRecipient}...`);
    const tx = await distributor.distribute(
      testRecipient,
      ethers.parseUnits(testAmount, Number(process.env.TOKEN_DECIMALS || 18)),
      testTag
    );

    console.log('Transaction sent. Waiting for confirmation...');
    const receipt = await tx.wait();
    console.log('Reward distributed! Transaction hash:', receipt.transactionHash);
  } catch (err) {
    console.error('Error distributing reward:', err);
  }
}

main();