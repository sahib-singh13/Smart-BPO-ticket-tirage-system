const logger = require("@smart-bpo/logger");
const { TicketCategory } = require("@smart-bpo/shared-types");
const config = require("../config");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function containsAny(text, keywords) {
  return keywords.some((word) => text.includes(word));
}

function scoreSentiment(text) {
  let score = 4;

  const highNegatives = [
    "refund",
    "chargeback",
    "scam",
    "fraud",
    "lawsuit",
    "broken",
    "damage",
    "angry",
    "hate",
    "worst",
    "suck",
    "sucks",
    "terrible",
    "unacceptable",
    "demand"
  ];
  const mediumNegatives = [
    "not working",
    "issue",
    "problem",
    "error",
    "crash",
    "delayed",
    "delay",
    "bad",
    "slow",
    "unhappy",
    "complaint"
  ];
  const positives = ["thanks", "thank you", "appreciate", "love", "great"];

  if (containsAny(text, highNegatives)) score += 4;
  if (containsAny(text, mediumNegatives)) score += 2;
  if (containsAny(text, positives)) score -= 2;

  return clamp(score, 1, 10);
}

function categorize(text) {
  const billingKeywords = [
    "billing",
    "invoice",
    "charged",
    "charge",
    "payment",
    "price",
    "subscription",
    "refund",
    "cancel"
  ];
  const technicalKeywords = [
    "broken",
    "screen",
    "bug",
    "error",
    "crash",
    "issue",
    "problem",
    "login",
    "password",
    "app",
    "website",
    "server"
  ];

  if (containsAny(text, billingKeywords)) return TicketCategory.BILLING;
  if (containsAny(text, technicalKeywords)) return TicketCategory.TECHNICAL;
  return TicketCategory.GENERAL;
}

let client;

async function getClient() {
  if (client) {
    return client;
  }
  const { GoogleGenAI } = await import("@google/genai");
  client = new GoogleGenAI({ apiKey: config.ai.apiKey });
  return client;
}

async function analyzeText(text) {
  const normalized = String(text || "").toLowerCase();

  if (config.ai.provider === "gemini") {
    if (!config.ai.apiKey) {
      throw new Error("GEMINI_API_KEY is required when AI_PROVIDER=gemini");
    }

    try {
      const genai = await getClient();
      const response = await genai.models.generateContent({
        model: config.ai.model,
        contents:
          "You are a support triage model. Return JSON with two fields: " +
          "category (Billing, Technical, General) and severity (1-10). " +
          "Severity 1 means positive/calm. Severity 4-5 means neutral or mildly negative. " +
          "Severity 8-10 means very angry, demanding, or threatening. " +
          "Ticket: " +
          text,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: {
            type: "object",
            properties: {
              category: {
                type: "string",
                enum: [
                  TicketCategory.BILLING,
                  TicketCategory.TECHNICAL,
                  TicketCategory.GENERAL
                ]
              },
              severity: {
                type: "integer",
                minimum: 1,
                maximum: 10
              }
            },
            required: ["category", "severity"],
            additionalProperties: false
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return { severity: parsed.severity, category: parsed.category };
    } catch (err) {
      logger.error({ err }, "Gemini triage failed, falling back to heuristic");
      const fallbackSeverity = scoreSentiment(normalized);
      const fallbackCategory = categorize(normalized);
      return { severity: fallbackSeverity, category: fallbackCategory };
    }
  }

  await sleep(350 + Math.random() * 250);
  const severity = scoreSentiment(normalized);
  const category = categorize(normalized);

  return { severity, category };
}

module.exports = {
  analyzeText
};
