"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  ArtStyle,
  AspectRatio,
  computeCanvasSize,
  GenerateTextResponse,
  Resolution,
  safeFilename,
  SceneText,
  TextProvider,
} from "@/lib/cardnews";
import { renderSceneToDataUrl } from "@/lib/canvas";

type GeneratedScene = {
  text: SceneText;
  dataUrl: string;
};

const ASPECTS: AspectRatio[] = ["1:1", "4:5", "9:16", "16:9"];
const RESOLUTIONS: Resolution[] = ["1K", "2K", "4K"];
const STYLES: ArtStyle[] = ["모던 미니멀", "모던 다크", "파스텔"];

const PROVIDERS: Array<{ value: TextProvider; label: string }> = [
  { value: "mock", label: "Mock (키 없이)" },
  { value: "openai", label: "OpenAI 호환" },
  { value: "gemini", label: "Gemini" },
];

const MODELS: Record<TextProvider, string[]> = {
  mock: ["mock"],
  openai: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-4o"],
  gemini: ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"],
};

export default function Home() {
  const [content, setContent] = useState("");
  const [sceneCount, setSceneCount] = useState<number>(8);
  const [aspect, setAspect] = useState<AspectRatio>("1:1");
  const [resolution, setResolution] = useState<Resolution>("2K");
  const [artStyle, setArtStyle] = useState<ArtStyle>("모던 미니멀");

  const [provider, setProvider] = useState<TextProvider>("mock");
  const [model, setModel] = useState<string>(MODELS.mock[0]);
  const [apiKey, setApiKey] = useState<string>("");
  const [rememberKey, setRememberKey] = useState<boolean>(false);

  const [useRefImages, setUseRefImages] = useState(false);
  const [refImages, setRefImages] = useState<File[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string>("");

  const [scenes, setScenes] = useState<GeneratedScene[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const abortRef = useRef<AbortController | null>(null);

  const { width, height } = useMemo(
    () => computeCanvasSize(aspect, resolution),
    [aspect, resolution],
  );

  const storageKey = useMemo(() => `cardnews_apiKey_${provider}`, [provider]);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setApiKey(saved);
      setRememberKey(true);
    } else {
      setApiKey("");
      setRememberKey(false);
    }
  }, [storageKey]);

  useEffect(() => {
    const nextModels = MODELS[provider];
    if (!nextModels.includes(model)) setModel(nextModels[0] ?? "");
  }, [provider, model]);

  async function onGenerate() {
    setError("");
    if (!content.trim()) {
      setError("콘텐츠를 입력해 주세요.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          sceneCount,
          language: "ko",
          artStyle,
          provider,
          model,
          apiKey: provider === "mock" ? "" : apiKey,
        }),
        signal: controller.signal,
      });

      const data = (await res.json()) as GenerateTextResponse & {
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "생성에 실패했습니다.");

      if (rememberKey && provider !== "mock") {
        localStorage.setItem(storageKey, apiKey);
      } else {
        localStorage.removeItem(storageKey);
      }

      const backgroundFiles = useRefImages ? refImages : [];

      const rendered: GeneratedScene[] = [];
      for (let i = 0; i < data.scenes.length; i++) {
        const bg =
          backgroundFiles.length > 0
            ? backgroundFiles[i % backgroundFiles.length]
            : undefined;
        const dataUrl = await renderSceneToDataUrl({
          scene: data.scenes[i]!,
          width,
          height,
          artStyle,
          backgroundFile: bg,
        });
        rendered.push({ text: data.scenes[i]!, dataUrl });
      }

      setScenes(rendered);
      setSelectedIndex(0);
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setIsGenerating(false);
    }
  }

  function onResetAll() {
    abortRef.current?.abort();
    setContent("");
    setSceneCount(8);
    setAspect("1:1");
    setResolution("2K");
    setArtStyle("모던 미니멀");
    setProvider("mock");
    setModel(MODELS.mock[0]);
    setApiKey("");
    setRememberKey(false);
    setUseRefImages(false);
    setRefImages([]);
    setScenes([]);
    setSelectedIndex(0);
    setError("");
  }

  async function downloadOne(index: number) {
    const scene = scenes[index];
    if (!scene) return;

    const title = safeFilename(scene.text.title || `scene_${index + 1}`);
    const blob = dataUrlToBlob(scene.dataUrl);
    saveAs(blob, `${String(index + 1).padStart(2, "0")}_${title}.png`);
  }

  async function downloadAllZip() {
    if (!scenes.length) return;

    const zip = new JSZip();
    const folder = zip.folder("cardnews") ?? zip;

    scenes.forEach((s, i) => {
      const title = safeFilename(s.text.title || `scene_${i + 1}`);
      const filename = `${String(i + 1).padStart(2, "0")}_${title}.png`;
      const base64 = s.dataUrl.split(",")[1] ?? "";
      folder.file(filename, base64, { base64: true });
    });

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, "cardnews.zip");
  }

  const selected = scenes[selectedIndex];

  return (
    <div className="h-screen w-screen overflow-hidden">
      <header className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4">
        <div className="flex items-center gap-3">
          <div className="text-sm font-semibold tracking-tight">AI 카드뉴스 생성기</div>
          <div className="hidden text-xs text-zinc-400 sm:block">
            출력: {width}×{height}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="h-9 rounded-md bg-zinc-900 px-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
            onClick={downloadAllZip}
            disabled={!scenes.length}
            type="button"
          >
            전체 다운로드
          </button>
        </div>
      </header>

      <main className="grid h-[calc(100vh-3.5rem)] grid-cols-[360px_1fr_340px] gap-0">
        {/* Left */}
        <aside className="h-full overflow-auto border-r border-zinc-800 bg-zinc-950 p-4">
          <button
            type="button"
            onClick={onResetAll}
            className="mb-4 flex h-10 w-full items-center justify-center rounded-md border border-red-900/60 bg-red-950/30 text-sm font-semibold text-red-200 hover:bg-red-950/50"
          >
            전체 초기화
          </button>

          <section className="space-y-2">
            <div className="text-sm font-semibold text-zinc-200">
              1. 콘텐츠 입력
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="카드뉴스로 만들 주제나 대본을 입력하세요..."
                className="h-40 w-full resize-none rounded-md border border-zinc-800 bg-zinc-950/40 p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-700"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
                <div>
                  예시: AI 기술이 우리 삶을 어떻게 변화시키고 있는지에 대한 이야기입니다...
                </div>
                <div>{content.length}자</div>
              </div>
            </div>
          </section>

          <section className="mt-5 space-y-3">
            <div className="text-sm font-semibold text-zinc-200">
              2. 생성 설정
            </div>

            <div className="grid gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
              <label className="grid gap-1">
                <span className="text-xs text-zinc-400">장면 수</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={sceneCount}
                  onChange={(e) => setSceneCount(Number(e.target.value))}
                  className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1">
                  <span className="text-xs text-zinc-400">비율</span>
                  <select
                    value={aspect}
                    onChange={(e) => setAspect(e.target.value as AspectRatio)}
                    className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                  >
                    {ASPECTS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-zinc-400">해상도</span>
                  <select
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value as Resolution)}
                    className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                  >
                    {RESOLUTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="grid gap-1">
                <span className="text-xs text-zinc-400">아트 스타일</span>
                <select
                  value={artStyle}
                  onChange={(e) => setArtStyle(e.target.value as ArtStyle)}
                  className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                >
                  {STYLES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <div className="rounded-md border border-zinc-800 bg-zinc-950/35 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-zinc-300">
                    AI 텍스트 생성
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="grid gap-1">
                    <span className="text-xs text-zinc-400">제공자</span>
                    <select
                      value={provider}
                      onChange={(e) =>
                        setProvider(e.target.value as TextProvider)
                      }
                      className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                    >
                      {PROVIDERS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1">
                    <span className="text-xs text-zinc-400">모델</span>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                    >
                      {MODELS[provider].map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-3 grid gap-2">
                  <label className="grid gap-1">
                    <span className="text-xs text-zinc-400">API 키</span>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      disabled={provider === "mock"}
                      placeholder={
                        provider === "mock"
                          ? "Mock 모드에서는 필요 없음"
                          : "키를 입력하세요"
                      }
                      className="h-9 rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700 disabled:opacity-60"
                    />
                  </label>

                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={rememberKey}
                      onChange={(e) => setRememberKey(e.target.checked)}
                      disabled={provider === "mock"}
                      className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                    />
                    이 브라우저에 키 저장
                  </label>
                </div>
              </div>

              <div className="rounded-md border border-zinc-800 bg-zinc-950/35 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-zinc-300">
                    참조 이미지 (선택)
                  </div>
                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <span className="text-zinc-500">사용</span>
                    <input
                      type="checkbox"
                      checked={useRefImages}
                      onChange={(e) => setUseRefImages(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                    />
                  </label>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={!useRefImages}
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    setRefImages(files.slice(0, 14));
                  }}
                  className="mt-3 block w-full text-xs text-zinc-400 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-zinc-100 hover:file:bg-zinc-700 disabled:opacity-60"
                />

                <div className="mt-2 text-xs text-zinc-500">
                  {useRefImages
                    ? `선택됨: ${refImages.length}개 (최대 14개)`
                    : "스타일/캐릭터 참고용 (옵션)"}
                </div>
              </div>

              {error ? (
                <div className="rounded-md border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-200">
                  {error}
                </div>
              ) : null}

              <button
                type="button"
                onClick={onGenerate}
                disabled={isGenerating}
                className="h-11 rounded-md bg-violet-700/80 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {isGenerating ? "생성 중..." : "생성"}
              </button>
            </div>
          </section>
        </aside>

        {/* Center */}
        <section className="h-full overflow-auto bg-zinc-950 p-4">
          {scenes.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-8 py-10 text-center">
                <div className="text-sm font-semibold text-zinc-200">
                  생성된 카드뉴스가 없습니다
                </div>
                <div className="mt-2 text-xs text-zinc-500">
                  좌측 패널에서 콘텐츠를 입력하고 생성 버튼을 눌러주세요
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {scenes.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedIndex(i)}
                  className={`group rounded-lg border bg-zinc-900/30 p-2 text-left hover:bg-zinc-900/50 ${
                    i === selectedIndex
                      ? "border-violet-500/70"
                      : "border-zinc-800"
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden rounded-md bg-zinc-950">
                    <img
                      src={s.dataUrl}
                      alt={s.text.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-2 truncate text-xs font-semibold text-zinc-200">
                    {String(i + 1).padStart(2, "0")} · {s.text.title}
                  </div>
                  <div className="mt-1 truncate text-xs text-zinc-500">
                    {s.text.body[0] ?? ""}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right */}
        <aside className="h-full overflow-auto border-l border-zinc-800 bg-zinc-950 p-4">
          {!selected ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <div className="text-sm font-semibold text-zinc-200">
                  다운로드할 장면을 선택해주세요
                </div>
                <div className="mt-2 text-xs text-zinc-500">
                  가운데 목록에서 카드뉴스를 클릭하세요
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
                <div className="text-sm font-semibold text-zinc-200">
                  {String(selectedIndex + 1).padStart(2, "0")} · {selected.text.title}
                </div>
                <div className="mt-1 text-xs text-zinc-500">
                  {width}×{height} · {aspect} · {resolution}
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/30 p-2">
                <img
                  src={selected.dataUrl}
                  alt={selected.text.title}
                  className="w-full rounded-md"
                />
              </div>

              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => downloadOne(selectedIndex)}
                  className="h-10 rounded-md bg-zinc-900 px-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
                >
                  PNG 다운로드
                </button>
                <button
                  type="button"
                  onClick={downloadAllZip}
                  className="h-10 rounded-md bg-zinc-900 px-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
                >
                  전체 ZIP 다운로드
                </button>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(",");
  const mime = meta?.match(/data:(.*?);base64/)?.[1] ?? "image/png";
  const bytes = atob(base64 ?? "");
  const array = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) array[i] = bytes.charCodeAt(i);
  return new Blob([array], { type: mime });
}
