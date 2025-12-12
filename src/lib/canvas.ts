import type { ArtStyle, SceneText } from "@/lib/cardnews";

export async function renderSceneToDataUrl(input: {
  scene: SceneText;
  width: number;
  height: number;
  artStyle: ArtStyle;
  backgroundFile?: File;
}): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = input.width;
  canvas.height = input.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  await drawBackground(ctx, input);
  drawText(ctx, input);

  return canvas.toDataURL("image/png");
}

async function drawBackground(
  ctx: CanvasRenderingContext2D,
  input: {
    width: number;
    height: number;
    artStyle: ArtStyle;
    backgroundFile?: File;
  },
) {
  const { width, height } = input;

  if (input.backgroundFile) {
    const img = await loadImageFromFile(input.backgroundFile);
    drawCoverImage(ctx, img, width, height);

    // readability overlay
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, width, height);
  if (input.artStyle === "파스텔") {
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1f2937");
  } else if (input.artStyle === "모던 다크") {
    grad.addColorStop(0, "#030712");
    grad.addColorStop(1, "#111827");
  } else {
    // 모던 미니멀
    grad.addColorStop(0, "#09090b");
    grad.addColorStop(1, "#18181b");
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // subtle vignette
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.15,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.8,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawText(
  ctx: CanvasRenderingContext2D,
  input: {
    scene: SceneText;
    width: number;
    height: number;
    artStyle: ArtStyle;
  },
) {
  const { width, height } = input;
  const paddingX = Math.round(width * 0.085);
  const paddingY = Math.round(height * 0.085);
  const maxTextWidth = width - paddingX * 2;

  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(255,255,255,0.96)";

  const titleBase = Math.round(Math.min(width, height) * 0.06);
  const bodyBase = Math.round(Math.min(width, height) * 0.038);

  const titleFont = fitFontSize(ctx, {
    text: input.scene.title,
    maxWidth: maxTextWidth,
    maxSize: titleBase,
    minSize: Math.max(18, Math.round(titleBase * 0.65)),
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontWeight: 800,
  });

  ctx.font = `${titleFont.weight} ${titleFont.size}px ${titleFont.family}`;
  const titleLines = wrapText(ctx, input.scene.title, maxTextWidth, 2);

  let y = paddingY;
  for (const line of titleLines) {
    ctx.fillText(line, paddingX, y);
    y += titleFont.size * 1.18;
  }

  y += Math.round(titleFont.size * 0.35);

  const bodyText = input.scene.body.join("\n");
  const bodyFont = fitFontSize(ctx, {
    text: bodyText,
    maxWidth: maxTextWidth,
    maxSize: bodyBase,
    minSize: Math.max(14, Math.round(bodyBase * 0.72)),
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontWeight: 500,
  });

  ctx.font = `${bodyFont.weight} ${bodyFont.size}px ${bodyFont.family}`;

  const maxBodyLines = Math.max(3, Math.round(height / (bodyFont.size * 1.25)) - 6);
  const lines = input.scene.body.length
    ? input.scene.body
    : wrapText(ctx, bodyText, maxTextWidth, maxBodyLines);

  for (const line of lines.slice(0, maxBodyLines)) {
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillText(line, paddingX, y);
    y += bodyFont.size * 1.35;
  }

  // footer index
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `600 ${Math.max(12, Math.round(Math.min(width, height) * 0.022))}px ui-sans-serif, system-ui`;
  ctx.fillText("AI 카드뉴스", paddingX, height - paddingY * 0.75);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  if (!words.length) return [];

  const lines: string[] = [];
  let current = words[0] ?? "";

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
      continue;
    }

    lines.push(current);
    current = words[i] ?? "";

    if (lines.length >= maxLines - 1) break;
  }

  if (lines.length < maxLines && current) lines.push(current);

  if (lines.length > maxLines) return lines.slice(0, maxLines);
  if (lines.length === maxLines) {
    // ellipsis if still overflow
    const last = lines[maxLines - 1] ?? "";
    let trimmed = last;
    while (trimmed && ctx.measureText(trimmed + "…").width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[maxLines - 1] = trimmed ? trimmed + "…" : "…";
  }

  return lines;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  input: {
    text: string;
    maxWidth: number;
    maxSize: number;
    minSize: number;
    fontFamily: string;
    fontWeight: number;
  },
): { size: number; family: string; weight: number } {
  let size = input.maxSize;
  while (size > input.minSize) {
    ctx.font = `${input.fontWeight} ${size}px ${input.fontFamily}`;
    const longest = longestLine(input.text);
    if (ctx.measureText(longest).width <= input.maxWidth) break;
    size -= 2;
  }
  return { size, family: input.fontFamily, weight: input.fontWeight };
}

function longestLine(text: string): string {
  const lines = text.split("\n").map((l) => l.trim());
  return lines.sort((a, b) => b.length - a.length)[0] ?? text;
}

async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(width / iw, height / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  const dx = (width - sw) / 2;
  const dy = (height - sh) / 2;

  ctx.drawImage(img, dx, dy, sw, sh);
}
