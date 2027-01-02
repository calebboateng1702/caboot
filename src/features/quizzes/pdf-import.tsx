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
      if (!response.ok) throw new Error(data.error || "CABEX AI could not process this PDF. Please check the file and try again.");
      const result = data as ImportResult;
      onImport(result);
      setMessage(`Added ${result.questions.length} question${result.questions.length === 1 ? "" : "s"} to your quiz. Review and edit them below before saving.`);
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Something went wrong while processing the PDF.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <section className="surface overflow-hidden border-[#2563eb]/15">
      <div className="border-b border-[var(--caboot-border)] bg-gradient-to-r from-[#2563eb]/[0.07] via-paper/70 to-[#18a999]/[0.07] px-5 py-4 sm:px-6">
        <p className="eyebrow">CABEX AI QUIZ BUILDER · POWERED BY GEMINI</p>
        <h2 className="mt-1 text-xl font-bold">Build a quiz from your learning material</h2>
        <p className="mt-1 text-sm text-muted">Bring in a PDF and let AI do the first pass. Review, edit and approve every question before publishing.</p>
      </div>
      <div className="stack p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={"cursor-pointer rounded-xl border p-4 transition " + (mode === "extract" ? "border-grape bg-grape/5" : "border-[var(--caboot-border)]")}><input className="mr-2 accent-grape" type="radio" checked={mode === "extract"} onChange={() => setMode("extract")} /> <span className="font-bold">Find questions in my PDF</span><p className="mt-1 pl-6 text-xs text-muted">Keep the questions and answer choices already in your document.</p></label>
          <label className={"cursor-pointer rounded-xl border p-4 transition " + (mode === "generate" ? "border-grape bg-grape/5" : "border-[var(--caboot-border)]")}><input className="mr-2 accent-grape" type="radio" checked={mode === "generate"} onChange={() => setMode("generate")} /> <span className="font-bold">Create fresh questions</span><p className="mt-1 pl-6 text-xs text-muted">Turn notes and reading material into new quiz questions.</p></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field"><span>Number of questions</span><select value={count} onChange={(event) => setCount(event.target.value)}>{[5, 10, 15, 20, 25, 30].map((n) => <option key={n} value={n}>{n} questions</option>)}</select></label>
          {mode === "generate" && <label className="field"><span>Difficulty</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>}
        </div>
        <input ref={inputRef} className="sr-only" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => void process(event.target.files?.[0])} />
        <button type="button" className="btn w-full sm:w-fit" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? "CABEX AI is reading your PDF…" : "↑ Upload PDF and build questions"}</button>
        <p className="text-xs text-muted">PDF files only · Maximum 10 MB · Imported questions remain editable drafts. Nothing is saved until you save your quiz.</p>
        {message && <p role={error ? "alert" : "status"} className={error ? "notice notice-error" : "notice notice-success"}>{message}</p>}
      </div>
    </section>
  );
}
