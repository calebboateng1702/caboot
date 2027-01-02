"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveQuizAction } from "./actions";
import { POINTS, TIME_LIMITS, type QuestionDraft, type QuizDraft } from "./schema";
import { PdfQuizImport } from "./pdf-import";

const blankOption = () => ({ text: "", isCorrect: false });
const blankQuestion = (): QuestionDraft => ({
  type: "MULTIPLE_CHOICE", prompt: "", timeLimit: 20, points: 1000, explanation: "",
  options: [blankOption(), blankOption(), blankOption(), blankOption()],
});
const COLOURS = ["border-l-[#2563eb]", "border-l-[#d9b56d]", "border-l-[#18a999]", "border-l-[#f07878]"];

export function QuizEditor({ id, version, status, initial }: {
  id: string | null; version: string | null; status: string; initial: QuizDraft;
}) {
  const router = useRouter();
  const [quiz, setQuiz] = useState(initial);
  const [keys, setKeys] = useState(() => initial.questions.map((_, i) => i));
  const [saved, setSaved] = useState({ version, status, json: JSON.stringify(initial) });
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(quiz) !== saved.json;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setQuestions = (questions: QuestionDraft[]) => setQuiz({ ...quiz, questions });
  const patch = (i: number, change: Partial<QuestionDraft>) =>
    setQuestions(quiz.questions.map((q, n) => (n === i ? { ...q, ...change } : q)));

  function move(i: number, by: number) {
    const swap = <T,>(list: T[]) => {
      const next = [...list];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    };
    setKeys(swap(keys));
    setQuestions(swap(quiz.questions));
  }

  function save(publish: boolean) {
    const sent = quiz;
    start(async () => {
      const result = await saveQuizAction(id, saved.version, sent, publish);
      if (!result.ok) return setErrors(result.errors);
      setErrors([]);
      setSaved({ version: result.version, status: result.status, json: JSON.stringify(sent) });
      if (!id) router.replace("/dashboard/quizzes/" + result.id);
    });
  }

  const published = saved.status === "PUBLISHED";
  return (
    <fieldset disabled={pending} className="stack min-w-0 border-0 p-0">
      <div className="surface p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3"><div><p className="eyebrow">CABEX quiz studio</p><h2 className="mt-1 text-2xl">Give your quiz its identity</h2></div><span className={"pill " + (published ? "pill-green" : "pill-yellow")}>{published ? "Published" : "Draft"}</span></div>
        <div className="grid gap-4">
          <label className="field"><span>Quiz title</span><input value={quiz.title} maxLength={120} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} placeholder="e.g. Science: The Solar System" /></label>
          <label className="field"><span>Description <span className="font-normal text-muted">(optional)</span></span><textarea rows={3} value={quiz.description} maxLength={500} onChange={(e) => setQuiz({ ...quiz, description: e.target.value })} placeholder="What will learners practise in this quiz?" /></label>
        </div>
      </div>

      <PdfQuizImport onImport={(result) => {
        const nextQuestions = [...quiz.questions, ...result.questions];
        const firstKey = Math.max(-1, ...keys) + 1;
        setKeys([...keys, ...result.questions.map((_, index) => firstKey + index)]);
        setQuiz({
          ...quiz,
          title: quiz.title.trim() ? quiz.title : result.title,
          description: quiz.description.trim() ? quiz.description : result.description,
          questions: nextQuestions,
        });
        setErrors([]);
      }} />

      <div className="section-heading"><div><p className="eyebrow">Question builder</p><h2 className="mt-1">Build your questions</h2><p className="mt-2 text-sm text-muted">Write engaging questions, set a time limit and mark the correct answer.</p></div><span className="pill pill-purple">{quiz.questions.length} {quiz.questions.length === 1 ? "question" : "questions"}</span></div>

      {quiz.questions.map((q, i) => (
        <section key={keys[i]} aria-label={"Question " + (i + 1)} className="surface min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--caboot-border)] bg-gradient-to-r from-[#2563eb]/[0.06] via-paper/70 to-[#18a999]/[0.06] px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#1746ad] text-sm font-extrabold text-white shadow-sm">{String(i + 1).padStart(2, "0")}</span><div><p className="font-bold">Question {i + 1}</p><p className="text-xs text-muted">{q.type === "TRUE_FALSE" ? "True or false" : "Multiple choice"}</p></div></div>
            <div className="flex items-center gap-1"><button type="button" aria-label={"Move question " + (i + 1) + " up"} title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white hover:text-grape disabled:opacity-30">↑</button><button type="button" aria-label={"Move question " + (i + 1) + " down"} title="Move down" disabled={i === quiz.questions.length - 1} onClick={() => move(i, 1)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white hover:text-grape disabled:opacity-30">↓</button><button type="button" onClick={() => { setKeys(keys.filter((_, n) => n !== i)); setQuestions(quiz.questions.filter((_, n) => n !== i)); }} className="rounded-lg px-3 py-2 text-xs font-semibold text-[#ad3048] hover:bg-coral/10">Remove</button></div>
          </div>
          <div className="stack p-4 sm:p-6">
            <label className="field"><span>Question text</span><textarea rows={2} value={q.prompt} maxLength={300} onChange={(e) => patch(i, { prompt: e.target.value })} placeholder="Ask something worth thinking about…" /></label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="field"><span>Question type</span><select value={q.type} onChange={(e) => { const type = e.target.value as QuestionDraft["type"]; patch(i, { type, options: type === "TRUE_FALSE" ? [{ text: "True", isCorrect: false }, { text: "False", isCorrect: false }] : blankQuestion().options }); }}><option value="MULTIPLE_CHOICE">Multiple choice</option><option value="TRUE_FALSE">True or false</option></select></label>
              <label className="field"><span>Time limit</span><select value={q.timeLimit} onChange={(e) => patch(i, { timeLimit: Number(e.target.value) })}>{TIME_LIMITS.map((t) => <option key={t} value={t}>{t} seconds</option>)}</select></label>
              <label className="field"><span>Points</span><select value={q.points} onChange={(e) => patch(i, { points: Number(e.target.value) })}>{POINTS.map((p) => <option key={p} value={p}>{p.toLocaleString()} points</option>)}</select></label>
            </div>
            <fieldset className="min-w-0 border-0 p-0"><legend className="mb-3 text-sm font-bold">Answer options <span className="font-normal text-muted">— choose the correct answer</span></legend><div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, n) => <div key={n} className={"flex min-w-0 items-center gap-3 rounded-xl border border-[var(--caboot-border)] border-l-4 bg-white p-2.5 " + COLOURS[n % 4]}><input type="radio" name={"correct-" + keys[i]} checked={o.isCorrect} className="size-4 shrink-0 accent-grape" aria-label={"Answer " + (n + 1) + " is correct"} onChange={() => patch(i, { options: q.options.map((x, m) => ({ ...x, isCorrect: m === n })) })} /><input value={o.text} maxLength={120} readOnly={q.type === "TRUE_FALSE"} aria-label={"Answer " + (n + 1)} placeholder={"Option " + (n + 1)} className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-sm outline-none" onChange={(e) => patch(i, { options: q.options.map((x, m) => (m === n ? { ...x, text: e.target.value } : x)) })} />{q.type === "MULTIPLE_CHOICE" && q.options.length > 2 && <button type="button" aria-label={"Remove answer " + (n + 1)} className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-coral/10 hover:text-[#ad3048]" onClick={() => patch(i, { options: q.options.filter((_, m) => m !== n) })}>×</button>}</div>)}
            </div>{q.type === "MULTIPLE_CHOICE" && q.options.length < 6 && <button type="button" className="mt-3 text-sm font-semibold text-grape hover:underline" onClick={() => patch(i, { options: [...q.options, blankOption()] })}>＋ Add another option</button>}</fieldset>
            <label className="field"><span>Answer explanation <span className="font-normal text-muted">(optional)</span></span><input value={q.explanation} maxLength={500} onChange={(e) => patch(i, { explanation: e.target.value })} placeholder="Explain why this answer is correct…" /></label>
          </div>
        </section>
      ))}

      <button type="button" className="surface-soft flex min-h-16 items-center justify-center gap-2 border-dashed px-5 text-sm font-bold text-grape hover:border-grape/40 hover:bg-grape/5" onClick={() => { setKeys([...keys, Math.max(-1, ...keys) + 1]); setQuestions([...quiz.questions, blankQuestion()]); }}>＋ Add another question</button>

      {errors.length > 0 && <ul role="alert" className="notice notice-error">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      <div className="surface sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5"><p role="status" className="text-xs font-semibold text-muted">{pending ? "Saving your quiz…" : dirty ? "You have unsaved changes" : saved.version ? (published ? "All changes saved · Published" : "All changes saved · Draft") : "Your quiz is ready"}</p><div className="flex flex-wrap gap-2"><button type="button" className="btn btn-quiet min-h-10 px-4 py-2 text-xs" onClick={() => save(false)}>{published ? "Save changes" : "Save draft"}</button>{!published && <button type="button" className="btn min-h-10 px-4 py-2 text-xs" onClick={() => save(true)}>Publish quiz →</button>}</div></div>
    </fieldset>
  );
}
