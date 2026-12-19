import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import {
  GITA_QUIZ_SCHEMA,
  GITA_QUIZ_SLUG,
  selectQuizSchemaForParticipant,
} from "../src/lib/gita-quiz-schema.ts";
import { calculatePsychometrics } from "../src/lib/scoring.ts";
import { DEFAULT_TC_VERSION, DEFAULT_TERMS_AND_CONDITIONS } from "../src/lib/terms.ts";

const prisma = new PrismaClient();

const DUMMY_TEST_EMAIL = "test@gitadarshan.dev";

async function main() {
  console.log("Seeding GitaDarshan — Shrimad Bhagavad Gita Quiz...");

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

  // Seed 1 idempotent Dummy Participant Account for Testing (/admin & /quiz)
  const dummyProfile = await prisma.respondentProfile.upsert({
    where: { email: DUMMY_TEST_EMAIL },
    update: {
      fullName: "Arjuna Pandava (Test)",
      firstName: "Arjuna",
      lastName: "Pandava",
      phoneNumber: "9999900001",
      address: "Hostel Block A, Kurukshetra Campus",
      college: "Indraprastha Institute of Technology",
      semester: "5th Sem",
      branch: "Computer Science",
      adminTags: JSON.stringify(["test-account"]),
    },
    create: {
      profileToken: crypto.randomUUID(),
      firstName: "Arjuna",
      middleName: "",
      lastName: "Pandava",
      fullName: "Arjuna Pandava (Test)",
      phoneNumber: "9999900001",
      email: DUMMY_TEST_EMAIL,
      address: "Hostel Block A, Kurukshetra Campus",
      college: "Indraprastha Institute of Technology",
      semester: "5th Sem",
      branch: "Computer Science",
      birthDate: "",
      gender: "",
      passwordHash: "",
      tosAccepted: true,
      tosVersion: "none",
      tosChecksum: "",
      tosIpHash: "seed-dummy-ip-hash",
      tosUserAgent: "SeedScript/1.0",
      adminTags: JSON.stringify(["test-account"]),
      isVerified: true,
    },
  });

  const existingDummyResponses = await prisma.response.count({
    where: { profileId: dummyProfile.id, campaignId: campaign.id },
  });

  if (existingDummyResponses === 0) {
    const activeSchema = selectQuizSchemaForParticipant(
      GITA_QUIZ_SCHEMA,
      `${dummyProfile.id}:${GITA_QUIZ_SLUG}`
    );
    const assignedQuestionIds = activeSchema.steps.flatMap((s) =>
      s.questions.map((q) => q.id)
    );
    const sampleAnswers: Record<string, string> = {};
    activeSchema.steps.forEach((step) => {
      step.questions.forEach((q, qIdx) => {
        if (q.correctOptionId) {
          // Answer most correctly, and pick a realistic alternate on one item
          sampleAnswers[q.id] =
            qIdx === 2 && q.options?.[0] ? q.options[0].id : q.correctOptionId;
        }
      });
    });

    const psychometrics = calculatePsychometrics(activeSchema, sampleAnswers);
    const answerLogs = activeSchema.steps.flatMap((step) =>
      step.questions.map((q) => {
        const val = sampleAnswers[q.id];
        const opt = q.options?.find((o) => o.id === val);
        return {
          stepId: step.id,
          stepTitle: step.title,
          questionId: q.id,
          questionTitle: q.title,
          questionType: q.type,
          traitKey: q.traitKey,
          selectedValue: val ?? null,
          selectedLabel: opt ? opt.label : String(val ?? "No answer"),
          isCorrect: q.correctOptionId ? val === q.correctOptionId : undefined,
        };
      })
    );
    const payload = psychometrics
      ? {
          ...sampleAnswers,
          _assignedQuestionIds: assignedQuestionIds,
          _psychometrics: psychometrics,
        }
      : { ...sampleAnswers, _assignedQuestionIds: assignedQuestionIds };

    const createdResponse = await prisma.response.create({
      data: {
        campaignId: campaign.id,
        profileId: dummyProfile.id,
        answersJson: JSON.stringify(payload),
        answerLogsJson: JSON.stringify(answerLogs),
        respondentRef: "RESP-TEST0001",
        completionSec: 145,
        attemptNumber: 1,
        ipHash: "seed-dummy-ip-hash",
        userAgent: "SeedScript/1.0",
      },
    });

    await prisma.consentLog.create({
      data: {
        campaignId: campaign.id,
        responseId: createdResponse.id,
        tcVersion: "none",
        tcChecksum: "",
        ipHash: "seed-dummy-ip-hash",
        userAgent: "SeedScript/1.0",
      },
    });
  }

  const questionCount = GITA_QUIZ_SCHEMA.steps.reduce(
    (sum, s) => sum + s.questions.length,
    0
  );

  console.log(
    `Ready: "${campaign.title}" (/s/${campaign.slug}) with ${GITA_QUIZ_SCHEMA.steps.length} sections and ${questionCount} questions.`
  );
  console.log(
    `Dummy test participant seeded: ${dummyProfile.fullName} <${dummyProfile.email}>`
  );
}

main()
  .catch((e) => {
    console.error("Failed to seed GitaDarshan quiz:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
