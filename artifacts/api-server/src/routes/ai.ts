import { Router, type IRouter } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db, servicesTable, agentsTable } from "@workspace/db";
import { ilike, or } from "drizzle-orm";
import { AiSearchBody, AiSearchResponse, GenerateAgentListingBody, GenerateAgentListingResponse } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

const SERVICE_KEYWORDS: Record<string, string[]> = {
  "PAN Card": ["pan", "pan card", "permanent account"],
  "Aadhaar Update": ["aadhaar", "aadhar", "uid", "unique id", "mobile number update"],
  "Birth Certificate": ["birth", "janam", "certificate"],
  "Income Certificate": ["income", "aay", "income proof"],
  "Caste Certificate": ["caste", "jati", "sc", "st", "obc"],
  "Driving License": ["driving", "dl", "licence", "license"],
  "Passport": ["passport", "travel document", "visa"],
  "GST Registration": ["gst", "goods and services tax", "business registration"],
  "Electricity Bill": ["electricity", "bijli", "power bill", "light bill"],
  "Water Bill": ["water", "paani", "water connection"],
};

function detectServiceFromQuery(query: string): string | null {
  const lower = query.toLowerCase();
  for (const [service, keywords] of Object.entries(SERVICE_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      return service;
    }
  }
  return null;
}

router.post("/ai/search", async (req, res): Promise<void> => {
  const parsed = AiSearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { query, userCity } = parsed.data;
  const detectedService = detectServiceFromQuery(query);

  let serviceRecord = null;
  if (detectedService) {
    const found = await db.select().from(servicesTable).where(
      or(ilike(servicesTable.name, `%${detectedService.split(" ")[0]}%`))
    );
    serviceRecord = found[0] ?? null;
  }

  // Fetch nearby/relevant agents
  const agents = await db.select().from(agentsTable).limit(4);

  let aiResponse;
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are FalconLink AI assistant helping Indian users with government document work.
User query: "${query}"
Detected service: ${detectedService ?? "general government help"}
User city: ${userCity ?? "India"}

Respond in a friendly, simple Hinglish style (mix of Hindi and English). Keep it SHORT and beginner-friendly.

Provide a JSON response with these exact fields:
{
  "explanation": "2-3 sentence simple explanation of what this service is and how FalconLink agents can help",
  "requiredDocuments": ["doc1", "doc2", "doc3"],
  "estimatedCost": "₹299 - ₹599",
  "estimatedTime": "3-5 business days",
  "steps": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "hinglishTip": "One friendly tip in Hinglish e.g. 'Aapka kaam FalconLink agent ke through bahut aasaan ho jaega!'"
}

Keep the explanation conversational. Documents should be practical and specific.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      aiResponse = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("No JSON in response");
    }
  } catch (err) {
    logger.warn({ err }, "Gemini API error, using fallback");
    aiResponse = {
      explanation: detectedService
        ? `${detectedService} ke liye aap sahi jagah aaye hain! FalconLink ke verified agents aapka kaam quickly aur accurately karenge, bina government office ke chakkar lagaye.`
        : "Aapki query samajh aa gayi. FalconLink ke verified local agents aapki government document work mein help karenge.",
      requiredDocuments: ["Aadhaar Card", "PAN Card", "Passport Photo", "Mobile Number"],
      estimatedCost: "₹299 - ₹799",
      estimatedTime: "3-7 business days",
      steps: [
        "FalconLink pe service book karein",
        "Verified agent aapse contact karega",
        "Documents share karein",
        "Agent form fill karega",
        "Confirmation SMS milega",
      ],
      hinglishTip: "Bilkul tension mat lo! FalconLink agent sab kuch handle karega.",
    };
  }

  const formattedAgents = agents.map(a => ({
    ...a,
    picture: a.picture ?? null,
    bio: a.bio ?? null,
    homeVisitPrice: a.homeVisitPrice ?? null,
  }));

  res.json(AiSearchResponse.parse({
    detectedService: detectedService ?? null,
    serviceId: serviceRecord?.id ?? null,
    explanation: aiResponse.explanation,
    requiredDocuments: aiResponse.requiredDocuments ?? [],
    estimatedCost: aiResponse.estimatedCost ?? "₹299 - ₹799",
    estimatedTime: aiResponse.estimatedTime ?? "3-7 days",
    steps: aiResponse.steps ?? [],
    suggestedAgents: formattedAgents,
    hinglishTip: aiResponse.hinglishTip ?? "FalconLink ke saath aapka kaam aasaan hai!",
  }));
});

router.post("/ai/listing-generator", async (req, res): Promise<void> => {
  const parsed = GenerateAgentListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, city } = parsed.data;

  let listing;
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are helping a local agent create a professional service listing for FalconLink AI marketplace.
Agent description: "${description}"
City: "${city}"

Generate a professional listing in JSON:
{
  "title": "Professional title (max 60 chars)",
  "description": "Compelling 2-3 paragraph service description",
  "pricingSuggestion": "Pricing range like ₹299 - ₹599 per service",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "faqs": [
    {"question": "Q1?", "answer": "A1"},
    {"question": "Q2?", "answer": "A2"},
    {"question": "Q3?", "answer": "A3"}
  ]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      listing = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("No JSON");
    }
  } catch (err) {
    logger.warn({ err }, "Gemini listing generator error, using fallback");
    listing = {
      title: `Professional Government Document Agent in ${city}`,
      description: `I am a verified and experienced government document specialist in ${city}. ${description}\n\nI help clients with all government paperwork quickly and accurately, saving you time and multiple office visits.\n\nWith years of experience, I ensure your documents are processed correctly the first time.`,
      pricingSuggestion: "₹299 - ₹799 per service",
      tags: ["verified agent", city.toLowerCase(), "government documents", "fast service", "home visit"],
      faqs: [
        { question: "How long does it take?", answer: "Most services are completed within 3-7 business days." },
        { question: "Do you offer home visits?", answer: "Yes, I offer doorstep service for an additional charge." },
        { question: "What documents do I need?", answer: "Aadhaar card and one additional ID proof are typically required." },
      ],
    };
  }

  res.json(GenerateAgentListingResponse.parse(listing));
});

export default router;
