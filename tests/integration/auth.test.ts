import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import * as auth from "@/features/auth/service";
import { db } from "@/lib/db";

const email = `test-${Date.now()}@example.com`;
afterAll(async () => { await db.user.deleteMany({ where: { email } }); await db.$disconnect(); });

describe("auth against PostgreSQL", () => {
  it("covers register, sign in, sign out and password reset", async () => {
    const input = { email, password: "first-password", displayName: "Test", role: "TEACHER" as const };
    const user = await auth.register(input);
    expect(user?.passwordHash).not.toContain("first-password");
    expect(await auth.register(input)).toBeNull();
    expect(await auth.verifyLogin(email, "wrong-password")).toBeNull();

    const session = await auth.createSession(user!.id);
    expect((await auth.userForToken(session))?.email).toBe(email);
    await auth.endSession(session);
    expect(await auth.userForToken(session)).toBeNull();

    const other = await auth.createSession(user!.id);
    const reset = (await auth.createResetToken(email))!;
    expect(await auth.resetPassword(reset, "second-password")).toBe(true);
    expect(await auth.resetPassword(reset, "third-password")).toBe(false);
    expect(await auth.userForToken(other)).toBeNull();
    expect(await auth.verifyLogin(email, "second-password")).not.toBeNull();
  });
});
