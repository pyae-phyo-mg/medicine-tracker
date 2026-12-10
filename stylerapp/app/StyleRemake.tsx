"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StyleSummary } from "@/lib/styles";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png"];
const PROGRESS = [
  "Uploading your photo…",
  "Studying faces and composition…",
  "Redrawing in your chosen style…",
  "Adding the finishing strokes…",
  "Assembling your diptych…",
];

type Result = { imageUrl: string; caption: string | null; styleName: string };
type Phase = "idle" | "loading" | "done" | "error";

export default function StyleRemake({ styles }: { styles: StyleSummary[] }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [styleId, setStyleId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, PROGRESS.length - 1)), 6000);
    return () => clearInterval(t);
  }, [phase]);

  const pickFile = useCallback((f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) return setError("Please choose a JPG or PNG photo.");
    if (f.size > MAX_BYTES) return setError("That photo is larger than 10 MB — please pick a smaller one.");
    setError(null);
    setResult(null);
    setPhase("idle");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, []);

  async function generate() {
    if (!file || !styleId) return;
    setStep(0);
    setPhase("loading");
    setError(null);
    setResult(null);
    const body = new FormData();
    body.append("photo", file);
    body.append("styleId", styleId);
    try {
      const res = await fetch("/api/generate", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setResult(data as Result);
      setPhase("done");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setPhase("error");
    }
  }

  function tryAnother() {
    setResult(null);
    setPhase("idle");
    document.getElementById("styles")?.scrollIntoView({ behavior: "smooth" });
  }

  const busy = phase === "loading";
  const canGenerate = !!file && !!styleId && !busy;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-32 pt-8 sm:pt-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">StyleRemake</h1>
        <p className="mt-2 text-stone-600">Upload a photo, pick a style, get a before / after diptych.</p>
      </header>

      {/* 1. Upload */}
      <section className="mb-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-stone-500">1 · Your photo</h2>
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}
          className={`flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-4 text-center transition ${
            dragging ? "border-orange-500 bg-orange-50" : "border-stone-300 bg-white hover:border-stone-400"
          }`}
        >
          {preview ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Your upload" className="max-h-72 rounded-lg object-contain" />
              <span className="text-sm text-stone-500">{file?.name} · tap to change</span>
            </>
          ) : (
            <>
              <span className="text-4xl" aria-hidden>📷</span>
              <span className="font-medium">Drop a photo here or tap to choose</span>
              <span className="text-sm text-stone-500">JPG or PNG, up to 10 MB</span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }}
          />
        </div>
      </section>

      {/* 2. Style */}
      <section id="styles" className="mb-10 scroll-mt-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-stone-500">2 · Pick a style</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {styles.map((s) => {
            const selected = s.id === styleId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyleId(s.id)}
                aria-pressed={selected}
                className={`rounded-xl border p-4 text-left transition ${
                  selected ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500" : "border-stone-200 bg-white hover:border-stone-400"
                }`}
              >
                <div className="font-semibold">{s.name}</div>
                <div className="mt-1 text-sm text-stone-600">{s.description}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Status */}
      {busy && (
        <div className="mb-8 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm" aria-live="polite">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
          <span>{PROGRESS[step]}</span>
        </div>
      )}
      {error && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
          <p>{error}</p>
          {phase === "error" && (
            <button onClick={generate} className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">
              Retry
            </button>
          )}
        </div>
      )}

      {/* 3. Result */}
      {result && (
        <section ref={resultRef} className="mb-10 scroll-mt-4">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-stone-500">3 · {result.styleName}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.imageUrl} alt={`Your photo and its ${result.styleName} version`} className="mx-auto w-full max-w-md rounded-xl shadow-md" />
          {result.caption && <p className="mx-auto mt-4 max-w-md text-center text-lg">{result.caption}</p>}
          <div className="mx-auto mt-5 flex max-w-md gap-3">
            <a
              href={result.imageUrl}
              download={`styleremake-${result.styleName.toLowerCase().replace(/\s+/g, "-")}.jpg`}
              className="flex-1 rounded-xl bg-stone-900 py-3 text-center font-semibold text-white"
            >
              Download
            </a>
            <button onClick={tryAnother} className="flex-1 rounded-xl border border-stone-300 bg-white py-3 font-semibold">
              Try another style
            </button>
          </div>
        </section>
      )}

      {/* Sticky generate bar */}
      <div className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-[#faf7f2]/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={generate}
            disabled={!canGenerate}
            className="w-full rounded-xl bg-orange-600 py-3.5 text-lg font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {busy ? "Generating…" : !file ? "Upload a photo to start" : !styleId ? "Pick a style" : "Generate"}
          </button>
        </div>
      </div>
    </main>
  );
}
