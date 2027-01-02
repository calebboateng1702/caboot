import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createSession } from "@/features/auth/service";
import { COOKIE } from "@/features/auth/current-user";

export const runtime = "nodejs";

function loginError(request: NextRequest, code: string) {
  return NextResponse.redirect(new URL("/login?error=" + encodeURIComponent(code), request.url));
}

export async function GET(request: NextRequest) {
  const store = await cookies();
  const clearFlowCookies = () => {
    store.delete("cabex_google_state");
    store.delete("cabex_google_nonce");
    store.delete("cabex_google_verifier");
    store.delete("cabex_google_role");
  };
  const params = request.nextUrl.searchParams;
  if (params.has("error")) {
    clearFlowCookies();
    return loginError(request, "google_cancelled");
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  const expectedState = store.get("cabex_google_state")?.value;
  const nonce = store.get("cabex_google_nonce")?.value;
  const verifier = store.get("cabex_google_verifier")?.value;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!code || !returnedState || !expectedState || returnedState !== expectedState || !nonce || !verifier || !clientId || !clientSecret || !redirectUri) {
    clearFlowCookies();
    return loginError(request, "google_invalid_response");
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) throw new Error("Google token exchange failed");
    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokens.id_token) throw new Error("Google did not return an ID token");

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email || payload.email_verified !== true || payload.nonce !== nonce) {
      throw new Error("Google identity verification failed");
    }

    const picture = payload.picture && /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(payload.picture)
      ? payload.picture
      : null;
    const displayName = payload.name?.trim() || payload.email.split("@")[0];
    const requestedRole = store.get("cabex_google_role")?.value === "STUDENT" ? "STUDENT" : "TEACHER";
    let user;
    try {
      user = await db.user.upsert({
        where: { googleId: payload.sub },
        update: { avatarUrl: picture, displayName },
        create: {
          email: payload.email.toLowerCase(),
          displayName,
          googleId: payload.sub,
          avatarUrl: picture,
          passwordHash: null,
          role: requestedRole,
        },
      });
    } catch (error) {
      // Only handle a unique-constraint collision (usually an existing
      // password account with this verified email). Never mask unrelated DB errors.
      if ((error as { code?: string }).code !== "P2002") throw error;

      const existing = await db.user.findUnique({
        where: { email: payload.email.toLowerCase() },
      });
      if (!existing) throw error;
      if (existing.googleId && existing.googleId !== payload.sub) {
        throw new Error("Google account is already linked elsewhere");
      }

      user = await db.user.update({
        where: { id: existing.id },
        data: { googleId: payload.sub, avatarUrl: picture, displayName },
      });
    }

    if (user.status !== "ACTIVE") {
      clearFlowCookies();
      return loginError(request, "account_unavailable");
    }
    const sessionToken = await createSession(user.id);
    store.set(COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    clearFlowCookies();
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (error) {
    console.error("Google sign-in failed:", error);
    clearFlowCookies();
    return loginError(request, "google_signin_failed");
  }
}
