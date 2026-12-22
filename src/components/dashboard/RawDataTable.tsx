import { Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import type { QuizSubmission } from "@/types/dashboard";
import { formatDuration } from "@/lib/format";

interface Props {
  submissions: QuizSubmission[];
}

/* ─── helpers ──────────────────────────────────────────────────── */

function csvRow(cells: (string | null | undefined)[]): string {
  return cells
    .map((c) => {
      const v = c ?? "";
      const escaped = v.replace(/"/g, '""');
      return /[,"\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
    })
    .join(",");
}

function downloadCsv(filename: string, rows: (string | null | undefined)[][]): void {
  const csv = rows.map(csvRow).join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function fmtDate(iso: string) {
  try {
    return format(new Date(iso), "dd/MM/yyyy HH:mm:ss", { locale: es });
  } catch {
    return iso;
  }
}

/* ─── Quiz table ────────────────────────────────────────────────── */

function QuizTable({ submissions }: { submissions: QuizSubmission[] }) {
  const QUIZ_HEADERS = [
    "Centro",
    "Género",
    "Edad",
    "Resultado 1",
    "Resultado 2",
    "Resultado 3",
    "Satisfecho",
    "Fecha",
    "Duración (s)"
  ];

  function exportQuiz() {
    const rows: (string | null)[][] = [
      QUIZ_HEADERS,
      ...submissions.map((s) => [
        s.centro,
        s.genero,
        s.edad,
        s.main_result,
        s.result_2,
        s.result_3,
        s.satisfied == null ? null : s.satisfied ? "Si" : "No",
        fmtDate(s.created_at),
        s.duration_seconds != null ? String(s.duration_seconds) : null,
      ]),
    ];
    downloadCsv(`cuestionarios_${Date.now()}.csv`, rows);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{submissions.length}</span> registros
        </p>
        <Button variant="outline" size="sm" onClick={exportQuiz} className="rounded-full gap-2">
          <Download className="h-4 w-4" />
          Exportar CSV
        </Button>
      </div>

      <div className="overflow-auto rounded-2xl border border-border" style={{ maxHeight: "68vh" }}>
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-muted-foreground">
            <tr>
              {QUIZ_HEADERS.map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {submissions.length === 0 ? (
              <tr>
                <td
                  colSpan={QUIZ_HEADERS.length}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  Sin datos
                </td>
              </tr>
            ) : (
              submissions.map((s) => (
                <tr key={s.id} className="hover:bg-muted/40 transition-colors">
                  <Td>{s.centro ?? "—"}</Td>
                  <Td>{s.genero ?? "—"}</Td>
                  <Td>{s.edad ?? "—"}</Td>
                  <Td bold>{s.main_result ?? "—"}</Td>
                  <Td>{s.result_2 ?? "—"}</Td>
                  <Td>{s.result_3 ?? "—"}</Td>
                  <Td>{s.satisfied == null ? "—" : s.satisfied ? "Si" : "No"}</Td>
                  <Td>{fmtDate(s.created_at)}</Td>
                  <Td mono>{s.duration_seconds != null ? formatDuration(s.duration_seconds) : "—"}</Td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Main export ───────────────────────────────────────────────── */

export function RawDataTable({ submissions }: Props) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
      <QuizTable submissions={submissions} />
    </div>
  );
}

/* ─── Table primitives ──────────────────────────────────────────── */

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="whitespace-nowrap px-3 py-2.5 text-left font-semibold tracking-wide uppercase text-[10px]">
      {children}
    </th>
  );
}

function Td({
  children,
  bold,
  mono,
  muted,
}: {
  children: React.ReactNode;
  bold?: boolean;
  mono?: boolean;
  muted?: boolean;
}) {
  return (
    <td
      className={[
        "whitespace-nowrap px-3 py-2",
        bold ? "font-semibold text-foreground" : "",
        mono ? "font-mono" : "",
        muted ? "text-muted-foreground" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </td>
  );
}
