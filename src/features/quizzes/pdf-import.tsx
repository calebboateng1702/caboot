"use client";

import { useRef, useState } from "react";
import type { QuestionDraft } from "./schema";

type ImportResult = { title: string; description: string; questions: QuestionDraft[] };

export function PdfQuizImport({ onImport }: { onImport: (result: ImportResult) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"extract" | "generate">("extract");
  const [count, setCount] = useState("10");
  const [difficulty, setDifficulty] = useState("medium");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function process(file?: File) {
    if (!file) return;
    setBusy(true); setMessage(""); setError(false);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("mode", mode);
      body.set("count", count);
      body.set("difficulty", difficulty);
      const response = await fetch("/api/quizzes/import-pdf", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not process this PDF.");
      const result = data as ImportResult;
      onImport(result);
      setMessage(`Imported ${result.questions.length} question${result.questions.length === 1 ? "" : "s"}. Review them below before saving.`);
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Something went wrong while processing the PDF.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <section className="surface overflow-hidden">
      <div className="border-b border-[var(--caboot-border)] bg-paper/70 px-5 py-4 sm:px-6">
        <p className="eyebrow">Gemini AI · Free tier</p>
        <h2 className="mt-1 text-xl font-bold">Turn a PDF into a quiz</h2>
        <p className="mt-1 text-sm text-muted">Upload lecture notes, textbooks or question papers. Gemini will prepare questions in this editor.</p>
      </div>
      <div className="stack p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={"cursor-pointer rounded-xl border p-4 transition " + (mode === "extract" ? "border-grape bg-grape/5" : "border-[var(--caboot-border)]")}><input className="mr-2 accent-grape" type="radio" checked={mode === "extract"} onChange={() => setMode("extract")} /> <span className="font-bold">Extract existing questions</span><p className="mt-1 pl-6 text-xs text-muted">Find questions and answer options already in the PDF.</p></label>
          <label className={"cursor-pointer rounded-xl border p-4 transition " + (mode === "generate" ? "border-grape bg-grape/5" : "border-[var(--caboot-border)]")}><input className="mr-2 accent-grape" type="radio" checked={mode === "generate"} onChange={() => setMode("generate")} /> <span className="font-bold">Generate new questions</span><p className="mt-1 pl-6 text-xs text-muted">Create a new quiz from notes or textbook content.</p></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field"><span>Number of questions</span><select value={count} onChange={(event) => setCount(event.target.value)}>{[5, 10, 15, 20, 25, 30].map((n) => <option key={n} value={n}>{n} questions</option>)}</select></label>
          {mode === "generate" && <label className="field"><span>Difficulty</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>}
        </div>
        <input ref={inputRef} className="sr-only" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => void process(event.target.files?.[0])} />
        <button type="button" className="btn w-full sm:w-fit" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? "Reading PDF and preparing questions…" : "↑ Choose PDF and import"}</button>
        <p className="text-xs text-muted">PDF only · Maximum 10 MB · Questions are added as editable drafts and are not saved until you save the quiz.</p>
        {message && <p role={error ? "alert" : "status"} className={error ? "notice notice-error" : "notice notice-success"}>{message}</p>}
      </div>
    </section>
  );
}
