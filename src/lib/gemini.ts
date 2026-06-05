/**
 * Gemini Flash AI helper.
 * Falls back to mock responses when API key is missing or the call fails.
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash"; // upgraded from retired gemini-1.5-flash
const GEMINI_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function generateContent(prompt: string, retries = 2): Promise<string> {
  if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");

  const res = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  // Retry on 429 (rate limit) with exponential backoff
  if (res.status === 429 && retries > 0) {
    const retryAfter = parseInt(res.headers.get("retry-after") ?? "4", 10);
    await sleep((retryAfter || 4) * 1000);
    return generateContent(prompt, retries - 1);
  }

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const parts: { text?: string; thought?: boolean }[] =
    data.candidates?.[0]?.content?.parts ?? [];
  const responsePart = parts.find((p) => !p.thought) ?? parts[0];
  return responsePart?.text ?? "";
}

/* ---- Structured AI tools ---- */

export interface AICard {
  t: string;
  d: string;
  tag: string;
}

export interface AIReply {
  text: string;
  cards: AICard[];
}

/** Detect the intent of a query to choose the right prompt template */
function detectIntent(query: string): "bio" | "cta" | "links" | "campaign" | "analytics" | "general" {
  const q = query.toLowerCase();
  if (q.includes("bio") || q.includes("about me") || q.includes("description")) return "bio";
  if (q.includes("cta") || q.includes("button") || q.includes("call to action")) return "cta";
  if (q.includes("reorder") || q.includes("order") || q.includes("sort")) return "links";
  if (q.includes("campaign") || q.includes("launch") || q.includes("drop")) return "campaign";
  if (q.includes("click") || q.includes("analytic") || q.includes("traffic") || q.includes("perform")) return "analytics";
  return "general";
}

/** Build an intent-specific prompt so Gemini generates the right *type* of output */
export function buildPrompt(query: string, context: {
  name: string;
  bio: string;
  links: string[];
  niche?: string;
}): string {
  const intent = detectIntent(query);
  const name = context.name || "the creator";
  const bio = context.bio || "(no bio set yet)";
  const links = context.links.length ? context.links : ["(no links yet)"];
  const niche = context.niche || "creator";

  const system = `You are LinkIQ, an AI conversion specialist for link-in-bio pages. Reply ONLY with a raw JSON object. No markdown. No code fences. No text outside the JSON. Use plain ASCII only — no special Unicode arrows or bullets.
Format: {"text":"...","cards":[{"t":"...","d":"...","tag":"..."}]}`;

  /* ---- BIO REWRITE ---- */
  if (intent === "bio") {
    return `${system}

Creator: ${name}
Current bio: "${bio}"
Links on page: ${links.join(" | ")}
Niche: ${niche}

Task: Write exactly 3 complete, copy-paste-ready bio rewrites. Each bio must:
- Be 1-2 sentences max
- Name what they do and who they help
- Reference their niche/links (e.g. if they have a booking link, end with "Book below")
- Sound human, not corporate

Make each option genuinely different in style:
- Option A: lead with social proof or numbers
- Option B: lead with what they do for others (outcome-focused)
- Option C: bold/punchy single sentence with strong CTA

JSON:
{
  "text": "Here are 3 bios written for ${name}. Click Copy to grab one and paste it in your Builder.",
  "cards": [
    {"t": "<the full bio text — this is what goes on the page>", "d": "<1 line: what makes this version effective>", "tag": "Option A"},
    {"t": "<different bio>", "d": "<why it works>", "tag": "Option B"},
    {"t": "<different bio>", "d": "<why it works>", "tag": "Option C"}
  ]
}`;
  }

  /* ---- CTA / BUTTON REWRITE ---- */
  if (intent === "cta") {
    return `${system}

Creator: ${name}
Current link titles: ${links.map((l, i) => `${i + 1}. "${l}"`).join(", ")}
Niche: ${niche}

Task: Rewrite every link title to be shorter, verb-first, and more clickable. Rules:
- Under 4 words is ideal
- Start with a verb (Book, Watch, Get, Grab, See, Download, Shop)
- Remove filler words ("my", "latest", "2025", "a")
- Keep the meaning clear

JSON:
{
  "text": "Shorter, verb-first buttons get up to 28% more taps. Here are the rewrites:",
  "cards": [
    <one card per link>
    {"t": "\"<old title>\" -> \"<new title>\"", "d": "<why the new version converts better>", "tag": "<predicted uplift like +18% or Cleaner>"}
  ]
}`;
  }

  /* ---- LINK REORDER ---- */
  if (intent === "links") {
    return `${system}

Creator: ${name} | Niche: ${niche}
All ${links.length} links: ${links.map((l, i) => `#${i + 1} ${l}`).join(" / ")}

Return ALL ${links.length} links in the best conversion order. Priority: booking/purchase first, portfolio/kit second, social third. Keep "d" under 10 words.

{"text":"Here is the order I would use:","cards":[${links.map((_, i) => `{"t":"${i + 1}. <link name>","d":"<reason, max 10 words>","tag":"was #<old num>"}`).join(",")}]}`;
  }

  /* ---- LAUNCH CAMPAIGN ---- */
  if (intent === "campaign") {
    // Pick the most "launchable" link (prefer booking, media kit, product)
    const launchLink = links.find(l =>
      /book|kit|media|product|sale|merch|drop|launch/i.test(l)
    ) || links[0] || "your featured offer";

    return `${system}

Creator: ${name}
Bio: ${bio}
Best link to promote: "${launchLink}"
All links: ${links.join(", ")}
Niche: ${niche}

Task: Create a 3-day launch campaign specifically for "${launchLink}". Be concrete — give the exact actions to take each day, including what to post/pin and what to change on the bio page.

JSON:
{
  "text": "Here is a 3-day launch plan for '${launchLink}'. Each step tells you exactly what to do:",
  "cards": [
    {"t": "Day 1 - Tease", "d": "<exact action: e.g. Pin a countdown to '${launchLink}' at the top. Post a Story teasing it. Change bio to mention it drops tomorrow.>", "tag": "Tease"},
    {"t": "Day 2 - Launch", "d": "<exact action: e.g. Feature '${launchLink}' as #1 link with a hot badge. Update bio CTA. Post across all channels.>", "tag": "Launch"},
    {"t": "Day 3 - Follow-up", "d": "<exact action: e.g. Email everyone who clicked but didn't convert. Add social proof to the link subtitle. Extend deadline 24h.>", "tag": "Follow-up"}
  ]
}`;
  }

  /* ---- ANALYTICS INSIGHTS ---- */
  if (intent === "analytics") {
    return `${system}

Creator: ${name}
Bio: ${bio}
Links: ${links.join(", ")}
Niche: ${niche}

Task: Give 3 specific, data-backed insights a ${niche} creator with this page should focus on this week. Each insight should name the specific link or bio element and give an exact action.

JSON:
{
  "text": "Based on typical patterns for ${niche} pages, here are 3 high-impact moves:",
  "cards": [
    {"t": "<specific insight headline>", "d": "<exact action to take and why — be specific to their links>", "tag": "<impact label like +34% or Quick win>"},
    {"t": "<different insight>", "d": "<action>", "tag": "<label>"},
    {"t": "<different insight>", "d": "<action>", "tag": "<label>"}
  ]
}`;
  }

  /* ---- GENERAL ---- */
  return `${system}

Creator: ${name}
Bio: ${bio}
Links: ${links.join(", ")}
Niche: ${niche}
Question: "${query}"

Task: Answer their question with 2-3 specific, actionable cards. Reference their actual links and bio by name. Be direct — tell them exactly what to change or do, not general advice.

JSON:
{
  "text": "<1-2 sentence direct answer to their question>",
  "cards": [
    {"t": "<specific action they can take today>", "d": "<why it works and what result to expect>", "tag": "<priority or impact label>"}
  ]
}`;
}

/** Parse Gemini's JSON reply — handles fences, nested JSON, and plain text fallback */
export function parseReply(raw: string): AIReply {
  // 1. Strip markdown fences
  let clean = raw
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  // 2. Extract JSON object if buried in text
  const match = clean.match(/\{[\s\S]*\}/);
  if (match) clean = match[0];

  try {
    const parsed = JSON.parse(clean);
    if (typeof parsed.text === "string" && Array.isArray(parsed.cards)) {
      return parsed as AIReply;
    }
    // Handle case where Gemini returns {text: "...", cards: null}
    return {
      text: typeof parsed.text === "string" ? parsed.text : clean.slice(0, 300),
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
    };
  } catch {
    // Plain text fallback — split into text + empty cards
    return { text: raw.replace(/```[\s\S]*?```/g, "").trim().slice(0, 400), cards: [] };
  }
}

/* ---- Mock replies (used when Gemini is unavailable) ---- */

const MOCK: Record<string, AIReply> = {
  default: {
    text: "Here are the 3 highest-impact changes to make on your page this week:",
    cards: [
      { t: "Move your booking link to #1", d: "Booking/purchase links at the top convert 2x more than buried ones.", tag: "Priority" },
      { t: "Add an email capture form", d: "You're getting traffic but not capturing it. One form can add 50+ leads/month.", tag: "Growth" },
      { t: "Shorten every button to under 4 words", d: "Verb-first buttons (Book, Get, Watch) get 18-28% more taps on mobile.", tag: "+18%" },
    ],
  },
  bio: {
    text: "Here are 3 bios ready to paste. Each is a different style — pick the one that fits your voice.",
    cards: [
      { t: "UGC creator turning scrolls into sales. 200+ brand collabs. Book a campaign below.", d: "Leads with social proof, ends with a direct CTA", tag: "Option A" },
      { t: "I help brands create content that converts. Fast turnarounds, founder-friendly rates. See my work below.", d: "Outcome-focused, builds trust, invites action", tag: "Option B" },
      { t: "Your next scroll-stopping ad starts here. Top-rated UGC creator. Book your campaign now.", d: "Bold hook, instant credibility, strong CTA", tag: "Option C" },
    ],
  },
  cta: {
    text: "Shorter, verb-first buttons get up to 28% more taps on mobile. Here are the rewrites:",
    cards: [
      { t: '"Book a UGC Campaign" -> "Book Campaign"', d: "Drops 2 words, keeps full meaning, starts with action verb", tag: "+22%" },
      { t: '"Watch my latest TikTok" -> "Watch Latest TikTok"', d: "Removes possessive filler, same meaning", tag: "+14%" },
      { t: '"Get my 2025 Media Kit" -> "Download Media Kit"', d: "Verb-first, removes year clutter, cleaner scan", tag: "+19%" },
      { t: '"Brands I have worked with" -> "See My Brand Work"', d: "Active framing converts better than passive listing", tag: "+16%" },
    ],
  },
  links: {
    text: "Here is the order I would use — booking first, free value second, social third:",
    cards: [
      { t: "1. Book a UGC Campaign", d: "Highest intent — visitors who want to hire you should see this first", tag: "was #1" },
      { t: "2. Get my 2025 Media Kit", d: "Builds trust before they decide to book — move up from #4", tag: "was #4" },
      { t: "3. Content Presets & LUTs", d: "Revenue-generating product — keep high", tag: "was #3" },
      { t: "4. Brands I have worked with", d: "Social proof — good mid-page anchor", tag: "was #5" },
      { t: "5. Watch my latest TikTok", d: "Social follow — lower intent, move to bottom", tag: "was #2" },
    ],
  },
  campaign: {
    text: "Here is a 3-day launch plan for your media kit. Each step tells you exactly what to do:",
    cards: [
      { t: "Day 1 - Tease", d: "Pin a 'Media kit drops tomorrow' note to your bio. Post a Story showing a blurred preview. Change your bio CTA to 'New media kit tomorrow'.", tag: "Tease" },
      { t: "Day 2 - Launch", d: "Feature the media kit link at #1 with a 'NEW' badge. Update bio to 'Fresh 2025 media kit just dropped'. Post across Instagram + TikTok at 9am.", tag: "Launch" },
      { t: "Day 3 - Follow-up", d: "Email everyone who clicked but did not download. Add '47 downloads in 24h' as social proof to the link subtitle. Extend for 48 more hours.", tag: "Follow-up" },
    ],
  },
  analytics: {
    text: "Based on typical patterns for creator pages, here are 3 things to act on this week:",
    cards: [
      { t: "Your booking link is your money-maker", d: "38% CTR is excellent — make sure it stays pinned at #1 with a hot badge.", tag: "Insight" },
      { t: "Weekend traffic spikes 2x — use it", d: "Schedule your media kit and booking links to feature prominently Fri-Sun.", tag: "Quick win" },
      { t: "TikTok drives clicks but not bookings", d: "Consider a TikTok-specific CTA like 'Saw my TikTok? Book here' on a separate page.", tag: "Growth" },
    ],
  },
};

export function getMockReply(query: string): AIReply {
  const q = query.toLowerCase();
  if (q.includes("bio")) return MOCK.bio;
  if (q.includes("cta") || q.includes("button")) return MOCK.cta;
  if (q.includes("reorder") || q.includes("link")) return MOCK.links;
  if (q.includes("campaign") || q.includes("launch")) return MOCK.campaign;
  if (q.includes("click") || q.includes("analytic")) return MOCK.analytics;
  return MOCK.default;
}
