export type AspectRatio = "1:1" | "4:5" | "9:16" | "16:9";
export type Resolution = "1K" | "2K" | "4K";
export type ArtStyle = "모던 미니멀" | "모던 다크" | "파스텔";

export type TextProvider = "mock" | "openai" | "gemini";

export interface SceneText {
  title: string;
  body: string[];
}

export interface GenerateTextRequest {
  content: string;
  sceneCount: number;
  language: "ko" | "en";
  artStyle: ArtStyle;
  provider: TextProvider;
  model: string;
  apiKey?: string;
}

export interface GenerateTextResponse {
  scenes: SceneText[];
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export function aspectToWH(aspect: AspectRatio): { w: number; h: number } {
  switch (aspect) {
    case "1:1":
      return { w: 1, h: 1 };
    case "4:5":
      return { w: 4, h: 5 };
    case "9:16":
      return { w: 9, h: 16 };
    case "16:9":
      return { w: 16, h: 9 };
  }
}

export function resolutionBase(res: Resolution): number {
  // base “long side” in pixels
  switch (res) {
    case "1K":
      return 720;
    case "2K":
      return 1080;
    case "4K":
      return 2048;
  }
}

export function computeCanvasSize(
  aspect: AspectRatio,
  resolution: Resolution,
): { width: number; height: number } {
  const { w, h } = aspectToWH(aspect);
  const base = resolutionBase(resolution);

  // scale so that the longer side is `base`
  const long = Math.max(w, h);
  const scale = base / long;
  const width = Math.round(w * scale);
  const height = Math.round(h * scale);
  return { width, height };
}

export function safeFilename(name: string): string {
  return name
    .trim()
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export function mockGenerateScenes(
  content: string,
  sceneCount: number,
): SceneText[] {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const sentences = normalized
    .split(/(?<=[.!?。！？])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const scenes: SceneText[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const seed = sentences[i] ?? sentences[i % Math.max(1, sentences.length)] ?? normalized;
    const title = seed.slice(0, 22) + (seed.length > 22 ? "…" : "");
    const bodyChunks = seed.length > 0 ? chunkByLength(seed, 26, 3) : ["내용을 입력해 주세요."];
    scenes.push({ title: title || `장면 ${i + 1}`, body: bodyChunks });
  }
  return scenes;
}

function chunkByLength(text: string, size: number, maxLines: number): string[] {
  const result: string[] = [];
  let rest = text;
  while (rest.length > 0 && result.length < maxLines) {
    result.push(rest.slice(0, size));
    rest = rest.slice(size);
  }
  return result;
}
