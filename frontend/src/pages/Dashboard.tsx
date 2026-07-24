import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp, Wallet, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api/axios";
import { Stat } from "../components/Stat";
import { currency, pct } from "../lib/format";
import type { Summary } from "../types";

export default function Dashboard() {
  const [data, setData] = useState<Summary | null>(null);
  const [detailMonth, setDetailMonth] = useState<"current" | "last" | null>(null);

  useEffect(() => {
    api.get<{ currentMonth: Summary["currentMonth"]; lastMonth: Summary["lastMonth"] }>(
      "/expenses/summary"
    ).then((r) => setData({ currentMonth: r.data.currentMonth, lastMonth: r.data.lastMonth }));
  }, []);

  if (!data) return <div className="text-sm text-muted">Loading…</div>;

  const change =
    data.lastMonth.total === 0
      ? data.currentMonth.total === 0 ? 0 : 100
      : ((data.currentMonth.total - data.lastMonth.total) / data.lastMonth.total) * 100;

  const chartData = data.currentMonth.byCategory.map((c) => ({
    name: c.category,
    current: c.total,
    last: data.lastMonth.byCategory.find((l) => l.category === c.category)?.total ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted">Your spending at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat 
          label="This month" 
          value={currency(data.currentMonth.total)} 
          icon={<Wallet size={16} />}
          onClick={() => setDetailMonth("current")}
        />
        <Stat 
          label="Last month" 
          value={currency(data.lastMonth.total)}
          onClick={() => setDetailMonth("last")}
        />
        <Stat
          label="Change"
          value={<span className={change >= 0 ? "text-red-600" : "text-emerald-600"}>{pct(change)}</span>}
          hint={change >= 0 ? "Spending increased" : "Nice — spending dropped"}
          icon={change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        />
      </div>

      {detailMonth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="card-p w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {detailMonth === "current" ? "This Month" : "Last Month"} Breakdown
              </h3>
              <button
                onClick={() => setDetailMonth(null)}
                className="btn-ghost px-1 py-1"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-2">
                <span className="text-sm text-muted">Total Spend</span>
                <span className="font-semibold">{currency((detailMonth === "current" ? data.currentMonth.spend : data.lastMonth.spend))}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-4 py-2">
                <span className="text-sm text-emerald-700">Total Receive</span>
                <span className="font-semibold text-emerald-700">{currency((detailMonth === "current" ? data.currentMonth.receive : data.lastMonth.receive))}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-2">
                <span className="text-sm font-medium">Net Total</span>
                <span className="text-lg font-bold">{currency((detailMonth === "current" ? data.currentMonth.total : data.lastMonth.total))}</span>
              </div>
              <div className="text-xs text-muted pt-2">
                Formula: Total Spend - Total Receive = Net Total
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card-p">
        <h2 className="text-sm font-semibold">By Category</h2>
        <div className="mt-4 h-72">
          {chartData.length === 0 ? (
            <div className="grid h-full place-items-center text-sm text-muted">
              No spending recorded this month yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                  formatter={(v: number) => currency(v)}
                />
                <Bar dataKey="last" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Last month" />
                <Bar dataKey="current" fill="#0f172a" radius={[4, 4, 0, 0]} name="This month" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
