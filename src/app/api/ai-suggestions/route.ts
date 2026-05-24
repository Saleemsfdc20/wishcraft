import { NextResponse } from "next/server";
import { getLocalAISuggestions } from "@/utils/aiMessages";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const { occasion, tone, language } = await req.json();

    if (!occasion || !tone || !language) {
      return NextResponse.json(
        { error: "Missing required parameters: occasion, tone, language" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (apiKey) {
      // Prompt construction for Claude
      const prompt = `You are a world-class greeting card copywriter. Write exactly 3 different short greeting card messages.
Occasion: ${occasion}
Tone: ${tone}
Language: ${language}

Rules:
1. Keep each message short, emotional, and suitable for placing on a decorative e-card (maximum 2-3 sentences).
2. Write directly in the requested language (English, Hindi, Urdu, or Arabic). If Urdu or Arabic is requested, use correct Arabic/Urdu script (RTL).
3. Do NOT include any introductory or concluding remarks, explanations, or markdown formatting.
4. Output MUST be a valid JSON object containing exactly one key "suggestions" which holds an array of 3 strings. Example format:
{"suggestions": ["message 1", "message 2", "message 3"]}

JSON response:`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-haiku-20240307",
          max_tokens: 400,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.content?.[0]?.text?.trim() || "";
        
        try {
          // Parse JSON directly from Claude's response
          const parsed = JSON.parse(content);
          if (parsed && Array.isArray(parsed.suggestions)) {
            return NextResponse.json({ suggestions: parsed.suggestions });
          }
        } catch (parseError) {
          // If JSON parse fails, try regex matching to extract array
          const match = content.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed && Array.isArray(parsed.suggestions)) {
              return NextResponse.json({ suggestions: parsed.suggestions });
            }
          }
        }
      }
    }

    // FALLBACK: Load from local premium dictionary if API key is not present or calls fail
    const localSuggestions = getLocalAISuggestions(occasion, tone, language);
    if (localSuggestions && localSuggestions.length > 0) {
      return NextResponse.json({ suggestions: localSuggestions.slice(0, 3) });
    }

    // Absolute fallback
    return NextResponse.json({ 
      suggestions: [
        `Wishing you a wonderful ${occasion.replace("-", " ")} filled with happiness!`,
        `May this ${occasion.replace("-", " ")} bring peace, prosperity, and joy to your life.`,
        `Sending you warm thoughts and best wishes on this special ${occasion.replace("-", " ")}.`
      ] 
    });

  } catch (error) {
    console.error("API Suggestions error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
