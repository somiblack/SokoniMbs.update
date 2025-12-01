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

describe("mpesa.stkPush", () => {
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
      expect(error.message).toContain("Invalid");
    }
  });

  it("rejects negative amounts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.stkPush({
        phoneNumber: "0704166953",
        amount: -100,
        offerId: "hot-1",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("positive");
    }
  });
});

describe("mpesa.buyAirtimeDiscount", () => {
  it("rejects invalid phone numbers", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.buyAirtimeDiscount({
        phoneNumber: "123",
        amount: 1000,
        airtimePhoneNumber: "0712345678",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid");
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
      expect(error.message).toContain("positive");
    }
  });
});

describe("mpesa.sellAirtimeCashback", () => {
  it("rejects invalid phone numbers", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.mpesa.sellAirtimeCashback({
        phoneNumber: "abc",
        airtimeAmount: 1000,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid");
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
      expect(error.message).toContain("positive");
    }
  });
});
