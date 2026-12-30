import type { Report } from "./service";

// A leading apostrophe stops spreadsheets running a nickname such as "=1+1" as a formula.
export function cell(value: string | number) {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function toCsv(report: Report, exportedAt = new Date()) {
  const rows: (string | number)[][] = [
    ["Quiz", report.title], ["Host", report.host], ["Played (UTC)", report.endedAt.toISOString()],
    ["Exported (UTC)", exportedAt.toISOString()], [],
    ["Rank", "Nickname", "Score", "Correct", "Answered", "Questions asked", "Average seconds",
      ...report.questions.map((q) => `Q${q.number}: ${q.prompt}`)],
    ...report.players.map((p) => [p.rank, p.nickname, p.score, p.correct, p.answered, report.questions.length,
      p.seconds?.toFixed(1) ?? "",
      ...report.questions.map((q) => {
        const a = q.answers.get(p.id);
        return a ? (a.isCorrect ? "Correct" : "Incorrect") : "No answer";
      })]),
  ];
  // The byte-order mark makes Excel read the file as UTF-8.
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
