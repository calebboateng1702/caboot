import { describe, expect, it } from "vitest";
import { registerSchema } from "@/features/auth/validation";
import { allow } from "@/lib/rate-limit";

const base = { email: " Ama@Example.com ", displayName: "Ama", password: "long-enough-pass", role: "TEACHER" };

describe("registration input", () => {
  it("normalises email", () => expect(registerSchema.parse(base).email).toBe("ama@example.com"));
  it("rejects short and over-long passwords", () => {
    expect(registerSchema.safeParse({ ...base, password: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "é".repeat(37) }).success).toBe(false);
  });
  it("rejects a self-assigned admin role", () => expect(registerSchema.safeParse({ ...base, role: "ADMIN" }).success).toBe(false));
});

describe("rate limit", () => {
  it("blocks past the limit and resets after the window", () => {
    expect([1, 2, 3].map(() => allow("k", 2, 100, 0))).toEqual([true, true, false]);
    expect(allow("k", 2, 100, 101)).toBe(true);
  });
});
