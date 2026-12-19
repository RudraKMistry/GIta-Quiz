import type { SurveySchemaDefinition } from "../types/survey";

/**
 * Canonical slug for the 20 December 2026 Shrimad Bhagavad Gita Quiz.
 */
export const GITA_QUIZ_SLUG = "shrimad-bhagavad-gita-2026";

/**
 * Canonical 30-Question Shrimad Bhagavad Gita Question Bank.
 * Each participant receives 20 deterministically randomized questions.
 */
export const GITA_QUIZ_ACTIVE_COUNT = 20;

export const GITA_QUIZ_SCHEMA: SurveySchemaDefinition = {
  version: "2.2.0",
  title: "Shrimad Bhagavad Gita Jayanti Quiz",
  description:
    "30-question Shrimad Bhagavad Gita bank (20 randomized questions presented per participant across Karma Yoga, Bhakti, Prakriti & Gunas, and Yogic Discipline).",
  category: "scripture",
  testType: "gita_quiz",
  estimatedMinutes: 12,
  steps: [
    {
      id: "gita_all_questions",
      title: "Shrimad Bhagavad Gita Quiz (20 Questions)",
      description:
        "Answer all 20 multiple-choice questions below and click Submit Quiz when finished.",
      questions: [
        {
          id: "q_gita_1",
          type: "single_choice",
          title:
            "According to Chapter 4, whenever there is a decline in Dharma, what does Lord Krishna promise?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 4.7–4.8",
          options: [
            {
              id: "opt_a",
              label:
                "Protect the righteous by granting them liberation from the cycle of birth and death",
            },
            {
              id: "opt_b",
              label: "Manifest Himself to restore Dharma and establish dharma",
            },
            {
              id: "opt_c",
              label: "Guide humanity through the eternal knowledge of Karma Yoga",
            },
            {
              id: "opt_d",
              label: "Destroy the influence of the three Gunas and establish Sattva",
            },
          ],
        },
        {
          id: "q_gita_2",
          type: "single_choice",
          title:
            "According to Chapter 7, what are the three qualities of Maya that make it difficult to overcome?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 7.14",
          options: [
            { id: "opt_a", label: "Sattva, Rajas and Tamas" },
            { id: "opt_b", label: "Dharma, Artha and Kama" },
            { id: "opt_c", label: "Jnana, Karma and Bhakti" },
            { id: "opt_d", label: "Prakriti, Purusha and Kala" },
          ],
        },
        {
          id: "q_gita_3",
          type: "single_choice",
          title:
            "According to Chapter 6, what does Lord Krishna suggest to Arjuna when he says that controlling the mind is difficult?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 6.35",
          options: [
            {
              id: "opt_a",
              label: "Through meditation alone, without depending on other disciplines",
            },
            {
              id: "opt_b",
              label: "Through knowledge of the distinction between the body and the soul",
            },
            {
              id: "opt_c",
              label: "Through practice (Abhyasa) and detachment (Vairagya)",
            },
            {
              id: "opt_d",
              label: "Through renunciation of worldly duties and complete isolation",
            },
          ],
        },
        {
          id: "q_gita_4",
          type: "single_choice",
          title:
            "Two people donate money. The first donates to gain public recognition, while the second donates without expecting anything in return. According to Chapter 17, what are their respective types of charity?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 17.20–17.21",
          options: [
            { id: "opt_a", label: "Sattvic and Tamasic" },
            { id: "opt_b", label: "Rajasic and Sattvic" },
            { id: "opt_c", label: "Tamasic and Sattvic" },
            { id: "opt_d", label: "Sattvic and Rajasic" },
          ],
        },
        {
          id: "q_gita_5",
          type: "single_choice",
          title:
            "According to Chapter 4, what is the significance of the statement that actions do not bind a person who understands the true nature of action?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 4.14–4.20",
          options: [
            {
              id: "opt_a",
              label: "Such a person performs actions only when they contribute to spiritual progress",
            },
            {
              id: "opt_b",
              label: "Such a person acts without selfish attachment or desire for personal reward",
            },
            {
              id: "opt_c",
              label: "Such a person renounces all actions that produce material consequences",
            },
            {
              id: "opt_d",
              label: "Such a person performs duties only as offerings during religious rituals",
            },
          ],
        },
        {
          id: "q_gita_6",
          type: "single_choice",
          title: "Match the chapter with its main teaching:",
          description:
            "1. Chapter 3 — A) Meditation  |  2. Chapter 6 — B) Devotion  |  3. Chapter 12 — C) Three types of faith  |  4. Chapter 17 — D) Karma Yoga",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Chapters 3, 6, 12 & 17",
          options: [
            { id: "opt_a", label: "1-D, 2-A, 3-B, 4-C" },
            { id: "opt_b", label: "1-A, 2-D, 3-C, 4-B" },
            { id: "opt_c", label: "1-B, 2-C, 3-A, 4-D" },
            { id: "opt_d", label: "1-C, 2-B, 3-D, 4-A" },
          ],
        },
        {
          id: "q_gita_7",
          type: "single_choice",
          title: "According to Chapter 12, who is especially dear to Lord Krishna?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 12.13",
          options: [
            {
              id: "opt_a",
              label:
                "A person who remains equal in pleasure and pain but seeks recognition for their devotion",
            },
            {
              id: "opt_b",
              label:
                "A person who is free from hatred, friendly and compassionate towards all beings",
            },
            {
              id: "opt_c",
              label: "A person who renounces worldly relationships and performs severe austerities",
            },
            {
              id: "opt_d",
              label:
                "A person who possesses scriptural knowledge and performs rituals without attachment",
            },
          ],
        },
        {
          id: "q_gita_8",
          type: "single_choice",
          title:
            "Which of the following correctly represents Krishna's eightfold lower material nature?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 7.4",
          options: [
            {
              id: "opt_a",
              label: "Earth, water, fire, air, space, mind, intellect and ego",
            },
            {
              id: "opt_b",
              label: "Earth, water, fire, air, space, consciousness, intellect and ego",
            },
            {
              id: "opt_c",
              label: "Earth, water, fire, air, mind, intellect, ego and living entity",
            },
            {
              id: "opt_d",
              label: "Earth, water, fire, air, space, mind, knowledge and consciousness",
            },
          ],
        },
        {
          id: "q_gita_9",
          type: "single_choice",
          title: "Which three things are considered equal by a self-controlled Yogi?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 6.8",
          options: [
            { id: "opt_a", label: "Pleasure, pain and success" },
            { id: "opt_b", label: "Gold, silver and precious stones" },
            { id: "opt_c", label: "Clay, stone and gold" },
            { id: "opt_d", label: "Honour, dishonour and victory" },
          ],
        },
        {
          id: "q_gita_10",
          type: "single_choice",
          title: "Which four categories of devotees are specifically mentioned in Gitaji?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 7.16",
          options: [
            { id: "opt_a", label: "Arta, Jijnasu, Artharthi and Jnani" },
            { id: "opt_b", label: "Jnani, Karma Yogi, Dhyana Yogi and Bhakta" },
            { id: "opt_c", label: "Arta, Sannyasi, Grihastha and Jijnasu" },
            { id: "opt_d", label: "Artharthi, Tapasvi, Jnani and Sannyasi" },
          ],
        },
        {
          id: "q_gita_11",
          type: "single_choice",
          title: "In which three categories is a Yogi considered superior?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 6.46",
          options: [
            {
              id: "opt_a",
              label:
                "Those performing sacrifices, those practising tapasya and those possessing knowledge",
            },
            {
              id: "opt_b",
              label:
                "Those practising tapasya, those possessing knowledge and those performing prescribed duties",
            },
            {
              id: "opt_c",
              label:
                "Those practising tapasya, those possessing knowledge and those performing rituals",
            },
            {
              id: "opt_d",
              label:
                "Those possessing knowledge, those practising meditation and those following renunciation",
            },
          ],
        },
        {
          id: "q_gita_12",
          type: "single_choice",
          title: "Who is considered the greatest among all Yogis?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_d",
          verseRef: "Bhagavad Gita 6.47",
          options: [
            {
              id: "opt_a",
              label: "One who has mastered the senses through severe tapasya",
            },
            {
              id: "opt_b",
              label: "One who possesses complete knowledge of the scriptures",
            },
            {
              id: "opt_c",
              label: "One who remains absorbed in meditation through complete detachment",
            },
            {
              id: "opt_d",
              label:
                "One who worships Krishna with faith and keeps their inner self absorbed in Him",
            },
          ],
        },
        {
          id: "q_gita_13",
          type: "single_choice",
          title:
            "Who was the first recipient of the eternal Yoga knowledge taught by Lord Krishna?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 4.1",
          options: [
            { id: "opt_a", label: "Manu – the father of mankind" },
            { id: "opt_b", label: "Vivasvan – the Sun-god" },
            { id: "opt_c", label: "Ikshvaku – the royal sage" },
            { id: "opt_d", label: "Narada Muni – the divine sage" },
          ],
        },
        {
          id: "q_gita_14",
          type: "single_choice",
          title: "Which two emotions should a person avoid coming under the influence of?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 3.34",
          options: [
            { id: "opt_a", label: "Kama and Krodha" },
            { id: "opt_b", label: "Raga and Dvesha" },
            { id: "opt_c", label: "Lobha and Moha" },
            { id: "opt_d", label: "Mana and Mada" },
          ],
        },
        {
          id: "q_gita_15",
          type: "single_choice",
          title:
            "According to Krishna, why can no living being remain completely inactive even for a single moment?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 3.5",
          options: [
            {
              id: "opt_a",
              label: "Because the soul continuously performs actions through its inherent nature",
            },
            {
              id: "opt_b",
              label:
                "Because everyone is helplessly driven to act by the three Gunas of material nature",
            },
            {
              id: "opt_c",
              label: "Because the mind and senses constantly seek contact with external objects",
            },
            {
              id: "opt_d",
              label: "Because performing prescribed duties is necessary to maintain Dharma",
            },
          ],
        },
        {
          id: "q_gita_16",
          type: "single_choice",
          title:
            "According to Lord Krishna, what is the most important reason for performing one's prescribed duties?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 3.20",
          options: [
            {
              id: "opt_a",
              label: "To attain personal perfection through the accumulation of good Karma",
            },
            {
              id: "opt_b",
              label: "To maintain the proper functioning of the world (Lokasangraha)",
            },
            {
              id: "opt_c",
              label: "To fulfil one's individual desires according to one's Varna",
            },
            {
              id: "opt_d",
              label: "To attain liberation by gradually renouncing the fruits of action",
            },
          ],
        },
        {
          id: "q_gita_17",
          type: "single_choice",
          title:
            "According to Lord Krishna, what are the two essential qualities required to control the restless mind?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 6.35",
          options: [
            { id: "opt_a", label: "Viveka (discrimination) and Vairagya (detachment)" },
            { id: "opt_b", label: "Shraddha (faith) and Bhakti (devotion)" },
            { id: "opt_c", label: "Abhyasa (practice) and Vairagya (detachment)" },
            { id: "opt_d", label: "Dhyana (meditation) and Samadhi (absorption)" },
          ],
        },
        {
          id: "q_gita_18",
          type: "single_choice",
          title:
            "Which of the following is considered Lord Krishna's superior energy (Para Prakriti)?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 7.5",
          options: [
            {
              id: "opt_a",
              label: "The eight elements constituting His lower material nature",
            },
            {
              id: "opt_b",
              label: "The cosmic manifestation created through the three Gunas",
            },
            {
              id: "opt_c",
              label: "The living entities (Jiva) that sustain the material universe",
            },
            {
              id: "opt_d",
              label: "The unmanifest material nature from which creation emerges",
            },
          ],
        },
        {
          id: "q_gita_19",
          type: "single_choice",
          title:
            "How many elements constitute Lord Krishna's inferior material energy (Apara Prakriti)?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 7.4",
          options: [
            { id: "opt_a", label: "Five" },
            { id: "opt_b", label: "Seven" },
            { id: "opt_c", label: "Eight" },
            { id: "opt_d", label: "Nine" },
          ],
        },
        {
          id: "q_gita_20",
          type: "single_choice",
          title:
            "What is the exact sequence of internal enemies that clouds wisdom and drives a person to commit sinful acts against their own will?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 3.37",
          options: [
            {
              id: "opt_a",
              label:
                "Kama (Lust), which gives rise to Krodha (Anger) when desires are obstructed",
            },
            {
              id: "opt_b",
              label: "Lobha (Greed), which develops into Moha (Delusion) through attachment",
            },
            {
              id: "opt_c",
              label: "Krodha (Anger), which transforms into Mada (Pride) through ego",
            },
            {
              id: "opt_d",
              label: "Raga (Attachment), which develops into Matsarya (Envy) through desire",
            },
          ],
        },
        {
          id: "q_gita_21",
          type: "single_choice",
          title: "According to Chapter 12, who is especially dear to Lord Krishna?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 12.13",
          options: [
            {
              id: "opt_a",
              label: "A person who is free from hatred and shows kindness towards all",
            },
            {
              id: "opt_b",
              label: "A person who seeks fame",
            },
            {
              id: "opt_c",
              label: "A person who considers themselves superior to others",
            },
            {
              id: "opt_d",
              label: "A person who is attached to material rewards",
            },
          ],
        },
        {
          id: "q_gita_22",
          type: "single_choice",
          title:
            "According to Chapter 17, which quality represents Sattvic charity (Daan)?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 17.20",
          options: [
            {
              id: "opt_a",
              label: "Giving charity to gain recognition",
            },
            {
              id: "opt_b",
              label: "Giving charity reluctantly",
            },
            {
              id: "opt_c",
              label:
                "Giving charity at the proper time and place, to a deserving person, without expecting anything in return",
            },
            {
              id: "opt_d",
              label: "Giving charity only to receive a favour later",
            },
          ],
        },
        {
          id: "q_gita_23",
          type: "single_choice",
          title:
            "According to Chapter 4, what is the significance of the statement that actions do not bind a person who understands the true nature of action?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 4.14–4.20",
          options: [
            {
              id: "opt_a",
              label: "Such a person should stop performing duties",
            },
            {
              id: "opt_b",
              label:
                "Such a person acts without selfish attachment or desire for personal reward",
            },
            {
              id: "opt_c",
              label: "Such a person is free to ignore moral responsibilities",
            },
            {
              id: "opt_d",
              label: "Such a person should avoid helping others",
            },
          ],
        },
        {
          id: "q_gita_24",
          type: "single_choice",
          title:
            "Which of the following is an example of Sattvic food according to Chapter 17?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 17.8",
          options: [
            { id: "opt_a", label: "Fresh and nourishing food" },
            { id: "opt_b", label: "Excessively spicy food" },
            { id: "opt_c", label: "Stale food" },
            { id: "opt_d", label: "Food prepared without care" },
          ],
        },
        {
          id: "q_gita_25",
          type: "single_choice",
          title:
            "Which material is specifically mentioned as the uppermost layer of the meditation seat?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_a",
          verseRef: "Bhagavad Gita 6.11",
          options: [
            { id: "opt_a", label: "Cotton cloth" },
            { id: "opt_b", label: "Deerskin" },
            { id: "opt_c", label: "Kusha grass" },
            { id: "opt_d", label: "Silk" },
          ],
        },
        {
          id: "q_gita_26",
          type: "single_choice",
          title: "What is the central distinction regarding the three Gunas?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 7.12",
          options: [
            { id: "opt_a", label: "Krishna is created by the three Gunas" },
            { id: "opt_b", label: "The three Gunas are independent of Krishna" },
            {
              id: "opt_c",
              label:
                "The three Gunas originate from Krishna, but He is not confined by them",
            },
            { id: "opt_d", label: "Only Sattva originates from Krishna" },
          ],
        },
        {
          id: "q_gita_27",
          type: "single_choice",
          title:
            "Under what condition does the mind act as a friend rather than an enemy to an individual?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 6.6",
          options: [
            {
              id: "opt_a",
              label: "When it is allowed to fulfill all its material desires",
            },
            {
              id: "opt_b",
              label: "When it is conquered and controlled by the self",
            },
            {
              id: "opt_c",
              label: "When it is completely suppressed through extreme fasting",
            },
            {
              id: "opt_d",
              label: "When it avoids all social interactions",
            },
          ],
        },
        {
          id: "q_gita_28",
          type: "single_choice",
          title:
            "How do common people generally determine what is right and worthy of following?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 3.21",
          options: [
            { id: "opt_a", label: "By studying ancient scriptures independently" },
            {
              id: "opt_b",
              label:
                "By following the standards and actions set by great leaders (Shreshtha)",
            },
            { id: "opt_c", label: "By consulting astrologers" },
            { id: "opt_d", label: "By relying solely on personal intuition" },
          ],
        },
        {
          id: "q_gita_29",
          type: "single_choice",
          title:
            "According to Lord Krishna, what should a person maintain regarding eating, sleeping and recreation to practise yoga successfully?",
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_c",
          verseRef: "Bhagavad Gita 6.17",
          options: [
            { id: "opt_a", label: "Complete avoidance" },
            { id: "opt_b", label: "Excessive indulgence" },
            { id: "opt_c", label: "Moderation and balance" },
            { id: "opt_d", label: "No fixed routine" },
          ],
        },
        {
          id: "q_gita_30",
          type: "single_choice",
          title:
            'What is the deeper meaning of the statement "Brahmarpanam Brahma Havir" ?',
          required: true,
          traitKey: "gita_wisdom",
          correctOptionId: "opt_b",
          verseRef: "Bhagavad Gita 4.24",
          options: [
            {
              id: "opt_a",
              label: "Only the person performing a sacrifice is important",
            },
            {
              id: "opt_b",
              label:
                "Everything connected with a spiritual sacrifice is seen as Brahman",
            },
            {
              id: "opt_c",
              label: "Sacrifices should only be performed for material benefits",
            },
            {
              id: "opt_d",
              label: "Knowledge is unnecessary for performing sacrifices",
            },
          ],
        },
      ],
    },
  ],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically picks `count` randomized questions per participant so every
 * user receives a distinct 20-of-30 set while page refreshes keep the exact same draw.
 */
export function selectQuizSchemaForParticipant(
  schema: SurveySchemaDefinition,
  participantSeed: string,
  count: number = GITA_QUIZ_ACTIVE_COUNT
): SurveySchemaDefinition {
  const allQuestions = schema.steps.flatMap((s) => s.questions || []);
  if (allQuestions.length <= count || schema.testType !== "gita_quiz") {
    return schema;
  }

  const rng = createMulberry32(hashSeed(`gita_draw_v1:${participantSeed}`));
  // Warm up generator state
  rng();
  rng();

  const pool = [...allQuestions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  const selected = pool.slice(0, count);
  const baseStep = schema.steps[0];

  return {
    ...schema,
    steps: [
      {
        id: baseStep?.id || "gita_all_questions",
        title: `Shrimad Bhagavad Gita Quiz (${selected.length} Questions)`,
        description: `Answer all ${selected.length} multiple-choice questions below and click Submit Quiz when finished.`,
        questions: selected,
      },
    ],
  };
}

/**
 * Reconstructs the active question subset used for a stored submission so
 * thank-you, admin, and CSV scoring always divide by the user's served count.
 */
export function resolveSchemaForAnswers(
  schema: SurveySchemaDefinition,
  answers: Record<string, unknown>,
  fallbackParticipantSeed?: string
): SurveySchemaDefinition {
  if (schema.testType !== "gita_quiz") {
    return schema;
  }

  const allQuestions = schema.steps.flatMap((s) => s.questions || []);
  const byId = new Map(allQuestions.map((q) => [q.id, q]));

  const assignedRaw = answers._assignedQuestionIds;
  if (Array.isArray(assignedRaw) && assignedRaw.length > 0) {
    const ordered = assignedRaw
      .map((id) => (typeof id === "string" ? byId.get(id) : undefined))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    if (ordered.length > 0) {
      const baseStep = schema.steps[0];
      return {
        ...schema,
        steps: [
          {
            id: baseStep?.id || "gita_all_questions",
            title: `Shrimad Bhagavad Gita Quiz (${ordered.length} Questions)`,
            description: baseStep?.description,
            questions: ordered,
          },
        ],
      };
    }
  }

  // Fallback for legacy pre-randomization 20-question records
  const answeredIds = new Set(
    Object.keys(answers).filter((k) => !k.startsWith("_"))
  );
  const matchedLegacy = allQuestions.filter((q) => answeredIds.has(q.id));
  if (matchedLegacy.length > 0 && matchedLegacy.length < allQuestions.length) {
    const baseStep = schema.steps[0];
    return {
      ...schema,
      steps: [
        {
          id: baseStep?.id || "gita_all_questions",
          title: `Shrimad Bhagavad Gita Quiz (${matchedLegacy.length} Questions)`,
          description: baseStep?.description,
          questions: matchedLegacy,
        },
      ],
    };
  }

  if (fallbackParticipantSeed) {
    return selectQuizSchemaForParticipant(schema, fallbackParticipantSeed);
  }

  return schema;
}

/**
 * Strips answer keys and verse citations from a quiz schema before sending it
 * to the browser so participants cannot inspect correct answers in DOM/network payloads.
 */
export function sanitizeSchemaForClient(
  schema: SurveySchemaDefinition
): SurveySchemaDefinition {
  if (schema.testType !== "gita_quiz") {
    return schema;
  }

  return {
    ...schema,
    steps: schema.steps.map((step) => ({
      ...step,
      questions: step.questions.map((q) => {
        const {
          correctOptionId: _correct,
          explanation: _explanation,
          verseRef: _verse,
          ...publicQuestion
        } = q;
        return publicQuestion;
      }),
    })),
  };
}

/**
 * Parses a campaign's stored schemaJson and upgrades stale Gita quiz schemas
 * automatically if the canonical bank has newer questions.
 */
export function resolveCampaignQuizSchema(
  campaignSlug: string,
  schemaJson?: string | null
): SurveySchemaDefinition {
  if (!schemaJson) {
    return GITA_QUIZ_SCHEMA;
  }
  try {
    const parsed = JSON.parse(schemaJson) as SurveySchemaDefinition;
    if (!parsed || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
      return GITA_QUIZ_SCHEMA;
    }
    if (campaignSlug === GITA_QUIZ_SLUG) {
      const canonicalCount = GITA_QUIZ_SCHEMA.steps.reduce(
        (sum, s) => sum + s.questions.length,
        0
      );
      const parsedCount = parsed.steps.reduce(
        (sum, s) => sum + (s.questions?.length ?? 0),
        0
      );
      if (parsedCount < canonicalCount) {
        return GITA_QUIZ_SCHEMA;
      }
    }
    return parsed;
  } catch {
    return GITA_QUIZ_SCHEMA;
  }
}
