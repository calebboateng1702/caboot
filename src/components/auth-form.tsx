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
            defaultValue={state.values?.[f.name] ?? f.defaultValue} />
          {f.hint && <small>{f.hint}</small>}
        </label>
      ))}
      {rolePicker && (
        <fieldset className="flex gap-4">
          <legend className="mb-1 font-medium">I am a</legend>
          <label><input type="radio" name="role" value="TEACHER" defaultChecked /> Teacher</label>
          <label><input type="radio" name="role" value="STUDENT" /> Student</label>
        </fieldset>
      )}
      {state.error && <p role="alert" className="notice bg-coral">{state.error}</p>}
      {state.message && <p role="status" className="notice bg-leaf">{state.message}</p>}
      <button className="btn" disabled={pending}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
