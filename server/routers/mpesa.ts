import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { sendStkPush, queryStkPushStatus } from "../lib/daraja";

/**
 * M-Pesa Daraja API Router
 * Handles STK push requests and payment processing using Safaricom's Daraja API
 */

export const mpesaRouter = router({
  /**
   * STK Push - Initiates M-Pesa payment prompt on user's phone
   * 
   * Flow:
   * 1. User enters phone number and clicks "Proceed to M-Pesa"
   * 2. This procedure calls Daraja API to send STK push
   * 3. M-Pesa prompt appears on user's phone automatically
   * 4. User enters PIN to complete payment
   */
  stkPush: publicProcedure
    .input(
      z.object({
        phoneNumber: z.string().min(10, "Invalid phone number"),
        amount: z.number().positive("Amount must be positive"),
        offerId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { phoneNumber, amount, offerId } = input;

      try {
        const response = await sendStkPush(
          phoneNumber,
          amount,
          offerId,
          `SokoniMbs Ke - Offer ${offerId}`
        );

        console.log(`[STK Push Success] Phone: ${phoneNumber}, Amount: ${amount}, Offer: ${offerId}`);

        return {
          success: true,
          message: "STK push sent successfully. Check your phone for the M-Pesa prompt.",
          checkoutRequestId: response.CheckoutRequestID,
          merchantRequestId: response.MerchantRequestID,
        };
      } catch (error: any) {
        console.error("[STK Push Error]", error.message);
        throw new Error(error.message || "Failed to send STK push. Please try again.");
      }
    }),

  /**
   * Query payment status
   * Check if payment was completed using CheckoutRequestID
   */
  queryPaymentStatus: publicProcedure
    .input(
      z.object({
        checkoutRequestId: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await queryStkPushStatus(input.checkoutRequestId);

        console.log(`[Query Status] CheckoutRequestID: ${input.checkoutRequestId}, ResultCode: ${response.ResultCode}`);

        return {
          resultCode: response.ResultCode || "0",
          resultDesc: response.ResultDesc || response.ResponseDescription,
          merchantRequestId: response.MerchantRequestID,
          checkoutRequestId: response.CheckoutRequestID,
        };
      } catch (error: any) {
        console.error("[Query Status Error]", error.message);
        throw new Error(error.message || "Failed to query payment status");
      }
    }),

  /**
   * Buy Airtime at 7% Discount
   * Users can purchase airtime at a reduced price
   */
  buyAirtimeDiscount: publicProcedure
    .input(
      z.object({
        phoneNumber: z.string().min(10, "Invalid phone number"),
        amount: z.number().positive("Amount must be positive"),
        airtimePhoneNumber: z.string().min(10, "Invalid airtime phone number"),
      })
    )
    .mutation(async ({ input }) => {
      const { phoneNumber, amount, airtimePhoneNumber } = input;
      const discountedAmount = Math.round(amount * 0.93);

      try {
        const response = await sendStkPush(
          phoneNumber,
          discountedAmount,
          `AIRTIME_BUY_${airtimePhoneNumber}`,
          `Buy airtime for ${airtimePhoneNumber} at 7% discount`
        );

        console.log(
          `[Buy Airtime] Phone: ${phoneNumber}, Airtime Phone: ${airtimePhoneNumber}, Original: ${amount}, Discounted: ${discountedAmount}`
        );

        return {
          success: true,
          message: "Airtime purchase initiated",
          originalAmount: amount,
          discountedAmount: discountedAmount,
          savings: amount - discountedAmount,
          checkoutRequestId: response.CheckoutRequestID,
          merchantRequestId: response.MerchantRequestID,
        };
      } catch (error: any) {
        console.error("[Buy Airtime Error]", error.message);
        throw new Error(error.message || "Failed to initiate airtime purchase");
      }
    }),

  /**
   * Sell Airtime for 80% Cashback
   * Users can sell their airtime and receive 80% of the value as M-Pesa
   */
  sellAirtimeCashback: publicProcedure
    .input(
      z.object({
        phoneNumber: z.string().min(10, "Invalid phone number"),
        airtimeAmount: z.number().positive("Airtime amount must be positive"),
      })
    )
    .mutation(async ({ input }) => {
      const { phoneNumber, airtimeAmount } = input;
      const cashbackAmount = Math.round(airtimeAmount * 0.8);

      try {
        // For selling airtime, we would typically need a different endpoint
        // For now, we'll use STK push to request the cashback payment
        const response = await sendStkPush(
          phoneNumber,
          cashbackAmount,
          `AIRTIME_SELL_${phoneNumber}`,
          `Cashback for selling airtime`
        );

        console.log(
          `[Sell Airtime] Phone: ${phoneNumber}, Airtime: ${airtimeAmount}, Cashback: ${cashbackAmount}`
        );

        return {
          success: true,
          message: "Airtime sale initiated",
          airtimeAmount: airtimeAmount,
          cashbackAmount: cashbackAmount,
          commission: airtimeAmount - cashbackAmount,
          transactionId: response.CheckoutRequestID,
          merchantRequestId: response.MerchantRequestID,
        };
      } catch (error: any) {
        console.error("[Sell Airtime Error]", error.message);
        throw new Error(error.message || "Failed to process airtime sale");
      }
    }),
});
