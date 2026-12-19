import { describe, expect, it } from "vitest";
import {
  detectBrand, formatCardNumber, formatExpiry, luhn, validateCardNumber, validateCvv,
  validateExpiry, validatePhone, validatePincode, validateVpa,
} from "./validation";

describe("UPI", () => {
  it("accepts real-looking VPAs", () => {
    for (const v of ["aarav@okhdfc", "a.mehta-99@ybl", "9876543210@paytm"]) expect(validateVpa(v)).toBeNull();
  });
  it("rejects bad ones with a reason", () => {
    expect(validateVpa("")).toMatch(/Enter/);
    expect(validateVpa("aarav")).toMatch(/@/);
    expect(validateVpa("@okhdfc")).toMatch(/doesn't look/);
    expect(validateVpa("aarav@")).toMatch(/doesn't look/);
    expect(validateVpa("aa rav@ok")).toMatch(/doesn't look/);
  });
});

describe("cards", () => {
  it("detects brands", () => {
    expect(detectBrand("4111")).toBe("visa");
    expect(detectBrand("5500 0000")).toBe("mastercard");
    expect(detectBrand("2221 0000")).toBe("mastercard");
    expect(detectBrand("2720 9900")).toBe("mastercard");
    expect(detectBrand("6070 0000")).toBe("rupay");
    expect(detectBrand("6522")).toBe("rupay");
    expect(detectBrand("3782")).toBe("unknown"); // Amex
  });
  it("groups digits in fours", () => {
    expect(formatCardNumber("4242424242424242999")).toBe("4242 4242 4242 4242");
    expect(formatCardNumber("42a42")).toBe("4242");
  });
  it("runs the Luhn check", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(luhn("4242424242424241")).toBe(false);
    expect(validateCardNumber("4242 4242 4242 4241")).toMatch(/isn't valid/);
    expect(validateCardNumber("5555 5555 5555 4444")).toBeNull();
  });
  it("formats and validates expiry", () => {
    expect(formatExpiry("9")).toBe("09/");
    expect(formatExpiry("1")).toBe("1");
    expect(formatExpiry("0829")).toBe("08/29");
    expect(formatExpiry("929")).toBe("09/29"); // pasted
    expect(formatExpiry("12/2")).toBe("12/2");
    expect(formatExpiry("08/", "08/2")).toBe("08"); // backspacing over the slash
    const now = new Date("2026-12-19");
    expect(validateExpiry("12/26", now)).toBeNull(); // valid through end of month
    expect(validateExpiry("11/26", now)).toMatch(/expired/);
    expect(validateExpiry("13/28", now)).toMatch(/month/);
    expect(validateExpiry("1228", now)).toMatch(/MM\/YY/);
  });
  it("validates CVV", () => {
    expect(validateCvv("123")).toBeNull();
    expect(validateCvv("12")).not.toBeNull();
  });
});

describe("address", () => {
  it("validates Indian mobile numbers and pincodes", () => {
    expect(validatePhone("98765 43210")).toBeNull();
    expect(validatePhone("5876543210")).toMatch(/start with/);
    expect(validatePincode("400053")).toBeNull();
    expect(validatePincode("040005")).toMatch(/start with 0/);
    expect(validatePincode("4000")).toMatch(/6 digits/);
  });
});
