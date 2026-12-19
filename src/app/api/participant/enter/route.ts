import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getClientIp,
  hashIpAddress,
  SAFE_RESPONDENT_SELECT,
  serializeClientProfile,
  setRespondentSessionCookie,
  signRespondentSessionToken,
} from "@/lib/respondent-auth";
import { extractAcceptLanguage, extractGeoHeaders } from "@/lib/request-forensics";
import { ParticipantEntrySchema } from "@/lib/schema";

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`participant_enter_${clientIp}`, 180, 60_000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many entry requests from this network. Please wait a moment and try again.",
          code: "RATE_LIMITED",
        },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload.", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    const parsed = ParticipantEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fill in all required participant details.",
          code: "VALIDATION_FAILED",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { name, number, email, address, college, sem, branch } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const nameParts = name.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || name.trim();
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
    const middleName =
      nameParts.length > 2 ? nameParts.slice(1, -1).join(" ") : "";

    const ipHash = hashIpAddress(clientIp);
    const userAgent = request.headers.get("user-agent") || "unknown";
    const acceptLanguage = extractAcceptLanguage(request);
    const geo = extractGeoHeaders(request);
    const now = new Date();

    const existing = await db.respondentProfile.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, status: true },
    });

    if (existing?.status === "SUSPENDED") {
      return NextResponse.json(
        {
          error: "This participant entry has been restricted by an administrator.",
          code: "ACCOUNT_SUSPENDED",
        },
        { status: 403 }
      );
    }

    const profile = existing
      ? await db.respondentProfile.update({
          where: { id: existing.id },
          data: {
            firstName,
            middleName,
            lastName,
            fullName: name.trim(),
            phoneNumber: number.trim(),
            address: address.trim(),
            college: college.trim(),
            semester: sem.trim(),
            branch: branch.trim(),
            lastLoginAt: now,
            loginCount: { increment: 1 },
            lastLoginIpHash: ipHash,
            lastCountry: geo.country,
            lastRegion: geo.region,
            lastUserAgent: userAgent,
            lastAcceptLanguage: acceptLanguage,
          },
          select: SAFE_RESPONDENT_SELECT,
        })
      : await db.respondentProfile.create({
          data: {
            profileToken: crypto.randomUUID(),
            firstName,
            middleName,
            lastName,
            fullName: name.trim(),
            phoneNumber: number.trim(),
            email: normalizedEmail,
            address: address.trim(),
            college: college.trim(),
            semester: sem.trim(),
            branch: branch.trim(),
            birthDate: "",
            gender: "",
            passwordHash: "",
            tosAccepted: true,
            tosVersion: "none",
            tosChecksum: "",
            tosIpHash: ipHash,
            tosUserAgent: userAgent,
            tosAgreedAt: now,
            lastLoginAt: now,
            loginCount: 1,
            lastLoginIpHash: ipHash,
            lastCountry: geo.country,
            lastRegion: geo.region,
            lastUserAgent: userAgent,
            lastAcceptLanguage: acceptLanguage,
          },
          select: SAFE_RESPONDENT_SELECT,
        });

    const token = signRespondentSessionToken(
      { pid: profile.id, pt: profile.profileToken },
      true
    );

    const res = NextResponse.json(
      {
        success: true,
        profile: serializeClientProfile(profile),
      },
      { status: existing ? 200 : 201 }
    );

    setRespondentSessionCookie(res, token, true);
    return res;
  } catch (error) {
    console.error("Participant entry error:", error);
    const devHint =
      process.env.NODE_ENV !== "production" && !process.env.DATABASE_URL
        ? " Missing .env / DATABASE_URL — create .env and run npx prisma db push."
        : "";
    return NextResponse.json(
      {
        error: `Could not save your details right now. Please try again.${devHint}`,
        code: "SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}
