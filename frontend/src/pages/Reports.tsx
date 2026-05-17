import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, ShieldCheck } from "lucide-react";
import { api } from "../api/axios";
import { currency, pct } from "../lib/format";
import type { MonthlyReport, Summary } from "../types";

interface ReportResponse { data: Summary["currentMonth"] & Summary["lastMonth"] & object; report: MonthlyReport; }

export default function Reports() {
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setErr(null);
    try {
      const r = await api.get<ReportResponse>("/ai/report/monthly");
      setReport(r.data.report);
    } catch (e) {
      const er = e as { response?: { data?: { message?: string } } };
      setErr(er.response?.data?.message ?? "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Sparkles size={20} /> Monthly AI report
          </h1>
          <p className="mt-1 text-sm text-muted">
            AI-generated insights comparing this month with last month.
          </p>
        </div>
        <button onClick={load} className="btn-ghost border border-line">Regenerate</button>
      </div>

      {loading && <div className="text-sm text-muted">Generating report…</div>}
      {err && <div className="card-p text-sm text-red-600">{err}</div>}

      {report && (
        <div className="space-y-4">
          <div className="card-p">
            <div className="flex items-center justify-between">
              <span className="chip">
                {report.generatedBy === "ai" ? "AI-generated" : "Rule-based fallback"}
              </span>
              <span className={`text-sm font-semibold ${report.pctChange >= 0 ? "text-red-600" : "text-emerald-600"}`}>
                {pct(report.pctChange)}
              </span>
            </div>
            <p className="mt-3 text-base leading-relaxed">{report.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="card-p">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <TrendingUp size={16} /> Top spending categories
              </h2>
              <ul className="mt-3 space-y-2">
                {report.topSpendCategories.map((c) => (
                  <li key={c.category} className="flex items-center justify-between text-sm">
                    <span>{c.category}</span>
                    <span className="flex items-center gap-3">
                      <span className="tabular-nums">{currency(c.total)}</span>
                      <span className={`text-xs ${c.deltaPct >= 0 ? "text-red-600" : "text-emerald-600"}`}>
                        {pct(c.deltaPct)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-p">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck size={16} /> Where to control spending
              </h2>
              <ul className="mt-3 space-y-3">
                {report.controlAreas.map((c) => (
                  <li key={c.category} className="rounded-lg border border-line p-3">
                    <div className="text-sm font-medium capitalize">{c.category}</div>
                    <div className="mt-1 text-xs text-muted">{c.reason}</div>
                    <div className="mt-2 text-xs"><span className="font-medium">Suggestion:</span> {c.suggestion}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {report.positives.length > 0 && (
            <div className="card-p">
              <h2 className="text-sm font-semibold">Wins this month</h2>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-emerald-700">
                {report.positives.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
