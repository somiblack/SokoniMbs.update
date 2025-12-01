import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";

/**
 * M-Pesa Daraja API Router
 * Handles STK push requests and payment processing
 * 
 * TODO: Add Daraja API credentials to environment variables:
 * - DARAJA_CONSUMER_KEY
 * - DARAJA_CONSUMER_SECRET
 * - DARAJA_SHORTCODE
 * - DARAJA_PASSKEY
 */

export const mpesaRouter = router({
  /**
   * STK Push - Initiates M-Pesa payment prompt on user's phone
   * 
   * Flow:
   * 1. User enters phone number and clicks "Proceed to M-Pesa"
   * 2. This procedure is called with phone number and amount
   * 3. Server calls Daraja API to send STK push
   * 4. M-Pesa prompt appears on user's phone automatically
   * 5. User enters PIN to complete payment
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
        // TODO: Implement Daraja API integration
        // 1. Get OAuth token from Daraja
        // 2. Call STK Push endpoint
        // 3. Return response with CheckoutRequestID
        
        // Placeholder response - will be replaced with actual Daraja API call
        console.log(`[STK Push] Phone: ${phoneNumber}, Amount: ${amount}, Offer: ${offerId}`);
        
        return {
          success: true,
          message: "STK push sent successfully",
          checkoutRequestId: `PLACEHOLDER_${Date.now()}`,
        };
      } catch (error) {
        console.error("[STK Push Error]", error);
        throw new Error("Failed to send STK push. Please try again.");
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
        // TODO: Implement Daraja API query status call
        console.log(`[Query Status] CheckoutRequestID: ${input.checkoutRequestId}`);
        
        return {
          resultCode: "0",
          resultDesc: "The service request has been accepted successfully.",
          merchantRequestId: "placeholder",
          checkoutRequestId: input.checkoutRequestId,
        };
      } catch (error) {
        console.error("[Query Status Error]", error);
        throw new Error("Failed to query payment status");
      }
    }),
});
