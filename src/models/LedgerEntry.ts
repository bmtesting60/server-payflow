import mongoose from "mongoose";

const ledgerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: "Transaction" },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["debit", "credit"], required: true },
    description: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("LedgerEntry", ledgerSchema);
