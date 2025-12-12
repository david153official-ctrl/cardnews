import { NextResponse } from "next/server";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  clampInt,
  GenerateTextRequest,
  GenerateTextResponse,
  mockGenerateScenes,
  SceneText,
} from "@/lib/cardnews";

export const runtime = "nodejs";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export async function POST(req: Request) {
  let body: GenerateTextRequest;
  try {
    body = (await req.json()) as GenerateTextRequest;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const content = (body.content ?? "").toString();
  const sceneCount = clampInt(Number(body.sceneCount ?? 0), 1, 20);
  const provider = (body.provider ?? "mock") as GenerateTextRequest["provider"];
  const model = (body.model ?? "") as string;
  const apiKey = (body.apiKey ?? "").toString().trim();
  const artStyle = body.artStyle ?? "모던 미니멀";
  const language = body.language ?? "ko";

  if (!content.trim()) {
    return json({ error: "content is required" }, 400);
  }

  try {
    let scenes: SceneText[];

    if (provider === "openai") {
      if (!apiKey) {
        scenes = mockGenerateScenes(content, sceneCount);
      } else {
        scenes = await generateWithOpenAI({
          apiKey,
          model: model || "gpt-4o-mini",
          sceneCount,
          content,
          language,
          artStyle,
        });
      }
    } else if (provider === "gemini") {
      if (!apiKey) {
        scenes = mockGenerateScenes(content, sceneCount);
      } else {
        scenes = await generateWithGemini({
          apiKey,
          model: model || "gemini-1.5-flash",
          sceneCount,
          content,
          language,
          artStyle,
        });
      }
    } else {
      scenes = mockGenerateScenes(content, sceneCount);
    }

    const res: GenerateTextResponse = { scenes };
    return json(res);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return json({ error: message }, 500);
  }
}

async function generateWithOpenAI(input: {
  apiKey: string;
  model: string;
  sceneCount: number;
  content: string;
  language: "ko" | "en";
  artStyle: string;
}): Promise<SceneText[]> {
  const client = new OpenAI({ apiKey: input.apiKey });

  const schemaHint =
    "Return JSON only. Shape: { scenes: Array<{ title: string, body: string[] }> }. body is 2-4 short lines.";

  const prompt =
    input.language === "ko"
      ? `다음 입력을 카드뉴스 ${input.sceneCount}장으로 요약해줘. 스타일: ${input.artStyle}. ${schemaHint}`
      : `Summarize into ${input.sceneCount} card-news slides. Style: ${input.artStyle}. ${schemaHint}`;

  const user = `${prompt}\n\nINPUT:\n${input.content}`;

  const completion = await client.chat.completions.create({
    model: input.model,
    temperature: 0.6,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You create concise slide copy for social media card news. Keep it factual and readable.",
      },
      { role: "user", content: user },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content ?? "";
  const parsed = safeParseJSON(raw);
  const scenes = normalizeScenes(parsed?.scenes, input.sceneCount, input.content);
  return scenes;
}

async function generateWithGemini(input: {
  apiKey: string;
  model: string;
  sceneCount: number;
  content: string;
  language: "ko" | "en";
  artStyle: string;
}): Promise<SceneText[]> {
  const genAI = new GoogleGenerativeAI(input.apiKey);
  const model = genAI.getGenerativeModel({ model: input.model });

  const schemaHint =
    "Return JSON only. Shape: { scenes: Array<{ title: string, body: string[] }> }. body is 2-4 short lines.";

  const prompt =
    input.language === "ko"
      ? `다음 입력을 카드뉴스 ${input.sceneCount}장으로 요약해줘. 스타일: ${input.artStyle}. ${schemaHint}`
      : `Summarize into ${input.sceneCount} card-news slides. Style: ${input.artStyle}. ${schemaHint}`;

  const res = await model.generateContent([
    { text: `${prompt}\n\nINPUT:\n${input.content}` },
  ]);

  const text = res.response.text();
  const parsed = safeParseJSON(text);
  const scenes = normalizeScenes(parsed?.scenes, input.sceneCount, input.content);
  return scenes;
}

function safeParseJSON(input: string): any {
  try {
    return JSON.parse(input);
  } catch {
    // try to extract first JSON object
    const start = input.indexOf("{");
    const end = input.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(input.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalizeScenes(
  maybeScenes: any,
  sceneCount: number,
  fallbackContent: string,
): SceneText[] {
  if (!Array.isArray(maybeScenes)) {
    return mockGenerateScenes(fallbackContent, sceneCount);
  }
  const cleaned: SceneText[] = maybeScenes
    .map((s: any) => {
      const title = typeof s?.title === "string" ? s.title.trim() : "";
      const body = Array.isArray(s?.body)
        ? s.body.map((x: any) => String(x ?? "").trim()).filter(Boolean)
        : [];
      return { title, body } satisfies SceneText;
    })
    .filter((s: SceneText) => s.title || s.body.length > 0);

  const result: SceneText[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const item = cleaned[i] ?? cleaned[i % Math.max(1, cleaned.length)];
    if (item) {
      result.push({
        title: item.title || `장면 ${i + 1}`,
        body: item.body.length ? item.body.slice(0, 4) : [""],
      });
    } else {
      result.push({ title: `장면 ${i + 1}`, body: [""] });
    }
  }
  return result;
}
