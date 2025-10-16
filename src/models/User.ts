import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

// Define interface for User document
interface IUser extends Document {
  email: string;
  password: string;
  businessName: string;
  balance: number;
  plaidAccessToken?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    businessName: { type: String, required: true },
    balance: { type: Number, default: 0 },
    plaidAccessToken: { type: String },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>("User", userSchema);
