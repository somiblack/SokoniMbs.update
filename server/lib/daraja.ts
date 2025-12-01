import axios from "axios";

/**
 * Daraja API Client
 * Handles OAuth token generation and STK push requests to Safaricom's M-Pesa API
 */

const DARAJA_BASE_URL = "https://sandbox.safaricom.co.ke";
const DARAJA_OAUTH_URL = `${DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`;
const DARAJA_STK_PUSH_URL = `${DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest`;
const DARAJA_QUERY_URL = `${DARAJA_BASE_URL}/mpesa/stkpushquery/v1/query`;

interface DarajaTokenResponse {
  access_token: string;
  expires_in: number;
}

interface StkPushResponse {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
}

interface QueryResponse {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResultCode?: string;
  ResultDesc?: string;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Get OAuth access token from Daraja
 */
export async function getDarajaToken(): Promise<string> {
  const consumerKey = process.env.DARAJA_CONSUMER_KEY;
  const consumerSecret = process.env.DARAJA_CONSUMER_SECRET;

  if (!consumerKey || !consumerSecret) {
    throw new Error("Daraja credentials not configured");
  }

  // Return cached token if still valid
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  try {
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

    const response = await axios.get<DarajaTokenResponse>(DARAJA_OAUTH_URL, {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });

    const token = response.data.access_token;
    const expiresIn = response.data.expires_in * 1000; // Convert to milliseconds

    // Cache token with 5 minute buffer before expiration
    cachedToken = {
      token,
      expiresAt: Date.now() + expiresIn - 5 * 60 * 1000,
    };

    return token;
  } catch (error) {
    console.error("[Daraja OAuth Error]", error);
    throw new Error("Failed to get Daraja access token");
  }
}

/**
 * Send STK push request to user's phone
 */
export async function sendStkPush(
  phoneNumber: string,
  amount: number,
  accountReference: string,
  transactionDesc: string
): Promise<StkPushResponse> {
  const shortcode = process.env.DARAJA_SHORTCODE;
  const passkey = process.env.DARAJA_PASSKEY;

  if (!shortcode || !passkey) {
    throw new Error("Daraja shortcode or passkey not configured");
  }

  try {
    const token = await getDarajaToken();

    // Format phone number to international format (254...)
    const formattedPhone = phoneNumber.replace(/^0/, "254");

    // Generate timestamp in format YYYYMMDDHHmmss
    const now = new Date();
    const timestamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");

    // Generate password: base64(shortcode + passkey + timestamp)
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    const payload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: `${process.env.VITE_FRONTEND_URL || "http://localhost:3000"}/api/mpesa/callback`,
      AccountReference: accountReference,
      TransactionDesc: transactionDesc,
    };

    const response = await axios.post<StkPushResponse>(DARAJA_STK_PUSH_URL, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error: any) {
    console.error("[STK Push Error]", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.errorMessage || "Failed to send STK push request"
    );
  }
}

/**
 * Query STK push request status
 */
export async function queryStkPushStatus(
  checkoutRequestId: string
): Promise<QueryResponse> {
  const shortcode = process.env.DARAJA_SHORTCODE;
  const passkey = process.env.DARAJA_PASSKEY;

  if (!shortcode || !passkey) {
    throw new Error("Daraja shortcode or passkey not configured");
  }

  try {
    const token = await getDarajaToken();

    // Generate timestamp in format YYYYMMDDHHmmss
    const now = new Date();
    const timestamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");

    // Generate password
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    const payload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    };

    const response = await axios.post<QueryResponse>(DARAJA_QUERY_URL, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error: any) {
    console.error("[Query Status Error]", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.errorMessage || "Failed to query payment status"
    );
  }
}
