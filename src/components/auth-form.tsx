"use client";
import { useActionState } from "react";
import type { FormState } from "@/features/auth/actions";

type Field = { name: string; label: string; type?: string; autoComplete?: string; defaultValue?: string; hint?: string };

export function AuthForm({ action, fields, submit, hidden, rolePicker }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  hidden?: Record<string, string>;
  rolePicker?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="stack">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <label key={f.name} className="field">
          <span>{f.label}</span>
          <input name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required
            defaultValue={state.values?.[f.name] ?? f.defaultValue}
            placeholder={f.type === "email" ? "you@example.com" : f.type === "password" ? "Enter your password" : "Enter " + f.label.toLowerCase()} />
          {f.hint && <small>{f.hint}</small>}
        </label>
      ))}
      {rolePicker && (
        <fieldset className="rounded-2xl border border-[var(--caboot-border)] bg-paper p-4">
          <legend className="px-1 text-sm font-bold">How will you use CABOOT?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--caboot-border)] bg-white p-3 text-sm font-semibold has-[:checked]:border-grape has-[:checked]:bg-grape/5"><input type="radio" name="role" value="TEACHER" defaultChecked className="size-4 accent-grape" /><span><strong className="block">I'm a teacher</strong><small className="font-normal text-muted">Create and host quizzes</small></span></label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--caboot-border)] bg-white p-3 text-sm font-semibold has-[:checked]:border-grape has-[:checked]:bg-grape/5"><input type="radio" name="role" value="STUDENT" className="size-4 accent-grape" /><span><strong className="block">I'm a student</strong><small className="font-normal text-muted">Play and track results</small></span></label>
          </div>
        </fieldset>
      )}
      {state.error && <p role="alert" className="notice notice-error">{state.error}</p>}
      {state.message && <p role="status" className="notice notice-success">{state.message}</p>}
      <button className="btn min-h-12 w-full" disabled={pending}>{pending ? "Please wait…" : submit + " →"}</button>
    </form>
  );
}
