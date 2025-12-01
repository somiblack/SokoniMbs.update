import { describe, expect, it } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("mpesa.buyAirtimeDiscount", () => {
  it("calculates 7% discount correctly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mpesa.buyAirtimeDiscount({
      phoneNumber: "0704166953",
      amount: 1000,
      airtimePhoneNumber: "0712345678",
    });

    expect(result.success).toBe(true);
    expect(result.originalAmount).toBe(1000);
    expect(result.discountedAmount).toBe(930); // 1000 * 0.93
    expect(result.savings).toBe(70);
    expect(result.checkoutRequestId).toBeDefined();
  });

  it("rejects invalid phone numbers", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.buyAirtimeDiscount({
        phoneNumber: "123", // Too short
        amount: 1000,
        airtimePhoneNumber: "0712345678",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid phone number");
    }
  });

  it("rejects negative amounts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.buyAirtimeDiscount({
        phoneNumber: "0704166953",
        amount: -1000,
        airtimePhoneNumber: "0712345678",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Amount must be positive");
    }
  });
});

describe("mpesa.sellAirtimeCashback", () => {
  it("calculates 80% cashback correctly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mpesa.sellAirtimeCashback({
      phoneNumber: "0704166953",
      airtimeAmount: 1000,
    });

    expect(result.success).toBe(true);
    expect(result.airtimeAmount).toBe(1000);
    expect(result.cashbackAmount).toBe(800); // 1000 * 0.8
    expect(result.commission).toBe(200);
    expect(result.transactionId).toBeDefined();
  });

  it("handles various airtime amounts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testCases = [
      { amount: 500, expectedCashback: 400 },
      { amount: 1500, expectedCashback: 1200 },
      { amount: 5000, expectedCashback: 4000 },
    ];

    for (const testCase of testCases) {
      const result = await caller.mpesa.sellAirtimeCashback({
        phoneNumber: "0704166953",
        airtimeAmount: testCase.amount,
      });

      expect(result.cashbackAmount).toBe(testCase.expectedCashback);
    }
  });

  it("rejects invalid phone numbers", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.sellAirtimeCashback({
        phoneNumber: "abc", // Invalid
        airtimeAmount: 1000,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid phone number");
    }
  });

  it("rejects negative airtime amounts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.sellAirtimeCashback({
        phoneNumber: "0704166953",
        airtimeAmount: -500,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Airtime amount must be positive");
    }
  });
});

describe("mpesa.stkPush", () => {
  it("initiates STK push with valid inputs", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mpesa.stkPush({
      phoneNumber: "0704166953",
      amount: 100,
      offerId: "hot-1",
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe("STK push sent successfully");
    expect(result.checkoutRequestId).toBeDefined();
  });

  it("rejects invalid phone numbers", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.stkPush({
        phoneNumber: "invalid",
        amount: 100,
        offerId: "hot-1",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid phone number");
    }
  });
});

describe("mpesa.queryPaymentStatus", () => {
  it("queries payment status with valid request ID", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mpesa.queryPaymentStatus({
      checkoutRequestId: "PLACEHOLDER_123456",
    });

    expect(result.resultCode).toBe("0");
    expect(result.checkoutRequestId).toBe("PLACEHOLDER_123456");
  });
});
