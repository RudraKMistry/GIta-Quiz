/**
 * Certificate eligibility helpers for the Shrimad Bhagavad Gita Quiz.
 * Physical certificates are awarded strictly to participants from VGEC
 * (Vishwakarma Government Engineering College) scoring 70% or higher.
 */

export const CERTIFICATE_MIN_PERCENT = 70;

/**
 * Optional IYF community/WhatsApp group invite link shown after club contacts.
 * Set NEXT_PUBLIC_IYF_GROUP_LINK in .env / Vercel or update this constant when ready.
 */
export const IYF_GROUP_LINK =
  process.env.NEXT_PUBLIC_IYF_GROUP_LINK?.trim() ||
  "https://chat.whatsapp.com/KwdmO01VA2l8OnY8VrC9Gx?s=cl&p=a&iam=2";

export function isVgecCollege(college: string | null | undefined): boolean {
  if (!college || typeof college !== "string") {
    return false;
  }

  const normalized = college
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return false;
  }

  // Match abbreviation ("VGEC", "V.G.E.C.", "VGEC Chandkheda")
  if (/\bv\s*g\s*e\s*c\b/.test(normalized)) {
    return true;
  }

  // Match full name ("Vishwakarma Government Engineering College" and common spelling variants)
  const hasVishwakarma = /\bvish[wv]akarma\b/.test(normalized);
  const hasGov = /\b(gover?n?ment|govt|gov)\b/.test(normalized);
  const hasEng = /\b(engineering|engg|eng)\b/.test(normalized);
  const hasCollege = /\bcollege\b/.test(normalized);

  return hasVishwakarma && hasGov && hasEng && hasCollege;
}

export function isCertificateEligible(
  accuracyPct: number | null | undefined,
  college: string | null | undefined
): boolean {
  if (typeof accuracyPct !== "number" || Number.isNaN(accuracyPct)) {
    return false;
  }
  return accuracyPct >= CERTIFICATE_MIN_PERCENT && isVgecCollege(college);
}
