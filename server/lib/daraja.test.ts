import { describe, expect, it, beforeAll } from "vitest";
import { getDarajaToken } from "./daraja";

/**
 * Test Daraja API credentials and OAuth functionality
 * These tests validate that the provided credentials are correct
 */

describe("Daraja API Integration", () => {
  it("should successfully authenticate with Daraja API using provided credentials", async () => {
    try {
      const token = await getDarajaToken();

      // Token should be a non-empty string
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);

      console.log("[Daraja Auth Success] OAuth token obtained successfully");
      console.log(`[Token Length] ${token.length} characters`);
    } catch (error: any) {
      console.error("[Daraja Auth Failed]", error.message);
      throw new Error(
        `Failed to authenticate with Daraja API. Error: ${error.message}. Please verify your credentials.`
      );
    }
  });

  it("should cache and reuse OAuth token", async () => {
    const token1 = await getDarajaToken();
    const token2 = await getDarajaToken();

    // Both tokens should be identical (from cache)
    expect(token1).toBe(token2);
    console.log("[Token Caching] OAuth token caching working correctly");
  });

  it("should have required environment variables configured", () => {
    const requiredVars = [
      "DARAJA_CONSUMER_KEY",
      "DARAJA_CONSUMER_SECRET",
      "DARAJA_SHORTCODE",
      "DARAJA_PASSKEY",
    ];

    for (const varName of requiredVars) {
      const value = process.env[varName];
      expect(value).toBeDefined();
      expect(value?.length).toBeGreaterThan(0);
      console.log(`[Config Check] ${varName}: ✓`);
    }
  });
});
