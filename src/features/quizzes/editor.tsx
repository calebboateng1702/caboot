"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveQuizAction } from "./actions";
import { POINTS, TIME_LIMITS, type QuestionDraft, type QuizDraft } from "./schema";

const blankOption = () => ({ text: "", isCorrect: false });
const blankQuestion = (): QuestionDraft => ({
  type: "MULTIPLE_CHOICE", prompt: "", timeLimit: 20, points: 1000, explanation: "",
  options: [blankOption(), blankOption(), blankOption(), blankOption()],
});
const COLOURS = ["border-l-grape", "border-l-sun", "border-l-leaf", "border-l-coral"];

export function QuizEditor({ id, version, status, initial }: {
  id: string | null; version: string | null; status: string; initial: QuizDraft;
}) {
  const router = useRouter();
  const [quiz, setQuiz] = useState(initial);
  // Stable React keys, so fields stay with their question when reordered.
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
      if (!id) router.replace(`/dashboard/quizzes/${result.id}`);
    });
  }

  const published = saved.status === "PUBLISHED";
  return (
    <fieldset disabled={pending} className="stack min-w-0">
      <label className="field"><span>Quiz title</span>
        <input value={quiz.title} maxLength={120} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} />
      </label>
      <label className="field"><span>Description (optional)</span>
        <input value={quiz.description} maxLength={500} onChange={(e) => setQuiz({ ...quiz, description: e.target.value })} />
      </label>

      {quiz.questions.map((q, i) => (
        <section key={keys[i]} aria-label={`Question ${i + 1}`} className="stack rounded-2xl border-2 border-ink/10 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Question {i + 1}</h2>
            <div className="flex gap-3 underline">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="disabled:opacity-30">Move up</button>
              <button type="button" disabled={i === quiz.questions.length - 1} onClick={() => move(i, 1)} className="disabled:opacity-30">Move down</button>
              <button type="button" onClick={() => {
                setKeys(keys.filter((_, n) => n !== i));
                setQuestions(quiz.questions.filter((_, n) => n !== i));
              }}>Remove</button>
            </div>
          </div>
          <label className="field"><span>Question text</span>
            <input value={q.prompt} maxLength={300} onChange={(e) => patch(i, { prompt: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="field"><span>Type</span>
              <select value={q.type} onChange={(e) => {
                const type = e.target.value as QuestionDraft["type"];
                patch(i, { type, options: type === "TRUE_FALSE"
                  ? [{ text: "True", isCorrect: false }, { text: "False", isCorrect: false }]
                  : blankQuestion().options });
              }}>
                <option value="MULTIPLE_CHOICE">Multiple choice</option>
                <option value="TRUE_FALSE">True or false</option>
              </select>
            </label>
            <label className="field"><span>Time limit</span>
              <select value={q.timeLimit} onChange={(e) => patch(i, { timeLimit: Number(e.target.value) })}>
                {TIME_LIMITS.map((t) => <option key={t} value={t}>{t} seconds</option>)}
              </select>
            </label>
            <label className="field"><span>Points</span>
              <select value={q.points} onChange={(e) => patch(i, { points: Number(e.target.value) })}>
                {POINTS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
          </div>
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 font-medium">Answers (select the correct one)</legend>
            {q.options.map((o, n) => (
              <div key={n} className={`flex items-center gap-3 rounded-lg border-l-8 pl-3 ${COLOURS[n % 4]}`}>
                <input type="radio" name={`correct-${keys[i]}`} checked={o.isCorrect} className="size-5 shrink-0"
                  aria-label={`Answer ${n + 1} is correct`}
                  onChange={() => patch(i, { options: q.options.map((x, m) => ({ ...x, isCorrect: m === n })) })} />
                <input value={o.text} maxLength={120} readOnly={q.type === "TRUE_FALSE"} aria-label={`Answer ${n + 1}`}
                  className="min-w-0 flex-1 rounded-lg border-2 border-ink/25 px-3 py-2"
                  onChange={(e) => patch(i, { options: q.options.map((x, m) => (m === n ? { ...x, text: e.target.value } : x)) })} />
                {q.type === "MULTIPLE_CHOICE" && q.options.length > 2 && (
                  <button type="button" aria-label={`Remove answer ${n + 1}`} className="underline"
                    onClick={() => patch(i, { options: q.options.filter((_, m) => m !== n) })}>Remove</button>
                )}
              </div>
            ))}
            {q.type === "MULTIPLE_CHOICE" && q.options.length < 6 && (
              <button type="button" className="self-start underline" onClick={() => patch(i, { options: [...q.options, blankOption()] })}>Add answer</button>
            )}
          </fieldset>
          <label className="field"><span>Explanation (optional)</span>
            <input value={q.explanation} maxLength={500} onChange={(e) => patch(i, { explanation: e.target.value })} />
          </label>
        </section>
      ))}

      <button type="button" className="btn btn-quiet self-start" onClick={() => {
        setKeys([...keys, Math.max(-1, ...keys) + 1]);
        setQuestions([...quiz.questions, blankQuestion()]);
      }}>Add question</button>

      {errors.length > 0 && (
        <ul role="alert" className="notice bg-coral">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={() => save(false)}>{published ? "Save changes" : "Save draft"}</button>
        {!published && <button type="button" className="btn" onClick={() => save(true)}>Publish</button>}
        <p role="status">{pending ? "Saving…" : dirty ? "Unsaved changes" : saved.version ? (published ? "Published" : "Draft saved") : ""}</p>
      </div>
    </fieldset>
  );
}
