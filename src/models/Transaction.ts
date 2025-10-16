import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    recipient: { type: String },
    fromAccount: { type: String },
    toAccount: { type: String },
    type: { type: String, enum: ["send", "receive"], required: true },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    paymentMethod: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
