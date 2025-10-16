import express from "express";
import Transaction from "../models/Transaction";
import LedgerEntry from "../models/LedgerEntry";
import User from "../models/User";
import { authMiddleware } from "../middleware/auth";

const router = express.Router();
router.use(authMiddleware);

// Create Transaction (Send Money)
router.post("/send", async (req, res) => {
  const { amount, currency, toAccount, description } = req.body;
  const userId = (req as any).user.userId;
  try {
    const user = await User.findById(userId);
    if (!user || user.balance < amount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    const transaction = new Transaction({
      userId,
      amount: -amount,
      currency,
      toAccount,
      type: "send",
      status: "pending",
    });
    await transaction.save();

    await new LedgerEntry({
      userId,
      transactionId: transaction._id,
      amount: -amount,
      type: "debit",
      description,
    }).save();

    user.balance -= amount;
    await user.save();

    // Placeholder: Integrate with bank API (e.g., Plaid ACH transfer)
    transaction.status = "completed"; // Simulate success
    await transaction.save();

    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: "Send failed" });
  }
});

// Create Transaction (Receive Money)
router.post("/receive", async (req, res) => {
  const { amount, currency, fromAccount, description } = req.body;
  const userId = (req as any).user.userId;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const transaction = new Transaction({
      userId,
      amount,
      currency,
      fromAccount,
      type: "receive",
      status: "pending",
    });
    await transaction.save();

    await new LedgerEntry({
      userId,
      transactionId: transaction._id,
      amount,
      type: "credit",
      description,
    }).save();

    user.balance += amount;
    await user.save();

    // Placeholder: Process via bank webhook or API
    transaction.status = "completed"; // Simulate success
    await transaction.save();

    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: "Receive failed" });
  }
});

// Get Transaction History
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: (req as any).user.userId,
    }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

export default router;
