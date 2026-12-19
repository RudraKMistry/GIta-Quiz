import { PrismaClient } from "@prisma/client";
import { GITA_QUIZ_SCHEMA, GITA_QUIZ_SLUG } from "../src/lib/gita-quiz-schema.ts";
import { DEFAULT_TC_VERSION, DEFAULT_TERMS_AND_CONDITIONS } from "../src/lib/terms.ts";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Gita Jayanti 2026 Quiz...");

  // Ensure this site showcases ONLY this single active quiz
  await prisma.campaign.updateMany({
    where: {
      slug: { not: GITA_QUIZ_SLUG },
      isActive: true,
    },
    data: {
      isActive: false,
    },
  });

  const campaign = await prisma.campaign.upsert({
    where: { slug: GITA_QUIZ_SLUG },
    update: {
      title: GITA_QUIZ_SCHEMA.title,
      description: GITA_QUIZ_SCHEMA.description,
      isActive: true,
      tcVersion: DEFAULT_TC_VERSION,
      tcContent: DEFAULT_TERMS_AND_CONDITIONS,
      schemaJson: JSON.stringify(GITA_QUIZ_SCHEMA),
    },
    create: {
      slug: GITA_QUIZ_SLUG,
      title: GITA_QUIZ_SCHEMA.title,
      description: GITA_QUIZ_SCHEMA.description,
      isActive: true,
      tcVersion: DEFAULT_TC_VERSION,
      tcContent: DEFAULT_TERMS_AND_CONDITIONS,
      schemaJson: JSON.stringify(GITA_QUIZ_SCHEMA),
    },
  });

  // Remove any previously seeded dummy test accounts/responses
  const dummyProfiles = await prisma.respondentProfile.findMany({
    where: {
      OR: [
        { email: "test@gitadarshan.dev" },
        { fullName: "Arjuna Pandava (Test)" },
        { adminTags: { contains: "test-account" } },
      ],
    },
    select: { id: true },
  });

  if (dummyProfiles.length > 0) {
    const dummyIds = dummyProfiles.map((d) => d.id);
    const dummyResponses = await prisma.response.findMany({
      where: {
        OR: [{ profileId: { in: dummyIds } }, { respondentRef: "RESP-TEST0001" }],
      },
      select: { id: true },
    });
    const dummyRespIds = dummyResponses.map((r) => r.id);
    if (dummyRespIds.length > 0) {
      await prisma.consentLog.deleteMany({
        where: { responseId: { in: dummyRespIds } },
      });
      await prisma.response.deleteMany({
        where: { id: { in: dummyRespIds } },
      });
    }
    await prisma.respondentProfile.deleteMany({
      where: { id: { in: dummyIds } },
    });
  }

  const questionCount = GITA_QUIZ_SCHEMA.steps.reduce(
    (sum, s) => sum + s.questions.length,
    0
  );

  console.log(
    `Ready: "${campaign.title}" (/s/${campaign.slug}) with ${GITA_QUIZ_SCHEMA.steps.length} section and ${questionCount} questions.`
  );
}

main()
  .catch((e) => {
    console.error("Failed to seed Gita Jayanti quiz:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
