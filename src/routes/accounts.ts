import express from "express";
import {
  Configuration,
  PlaidApi,
  PlaidEnvironments,
  Products,
  CountryCode,
} from "plaid";
import { authMiddleware } from "../middleware/auth";
import User from "../models/User";

const router = express.Router();

// Initialize Plaid client
const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || "sandbox"],
  baseOptions: {
    headers: {
      "PLAID-CLIENT-ID": process.env.PLAID_CLIENT_ID!,
      "PLAID-SECRET": process.env.PLAID_SECRET!,
    },
  },
});
const plaidClient = new PlaidApi(configuration);

router.use(authMiddleware);

// Create Link Token for Plaid
router.post("/link-token", async (req, res) => {
  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: (req as any).user.userId.toString() },
      client_name: "PayFlow",
      products: [Products.Auth, Products.Transactions],
      country_codes: [CountryCode.Us],
      language: "en",
    });
    res.json({ link_token: response.data.link_token });
  } catch (err: any) {
    console.error("Plaid linkTokenCreate error:", err);
    res.status(500).json({ error: "Failed to create link token" });
  }
});

// Exchange Public Token for Access Token
router.post("/exchange-token", async (req, res) => {
  const { public_token } = req.body;
  try {
    const response = await plaidClient.itemPublicTokenExchange({
      public_token,
    });
    await User.findByIdAndUpdate((req as any).user.userId, {
      $set: { plaidAccessToken: response.data.access_token },
    });
    res.json({ message: "Account linked successfully" });
  } catch (err: any) {
    console.error("Plaid itemPublicTokenExchange error:", err);
    res.status(500).json({ error: "Token exchange failed" });
  }
});

export default router;
