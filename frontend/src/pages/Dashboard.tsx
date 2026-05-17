import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api/axios";
import { Stat } from "../components/Stat";
import { currency, pct } from "../lib/format";
import type { Summary } from "../types";

export default function Dashboard() {
  const [data, setData] = useState<Summary | null>(null);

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
        <Stat label="This month" value={currency(data.currentMonth.total)} icon={<Wallet size={16} />} />
        <Stat label="Last month" value={currency(data.lastMonth.total)} />
        <Stat
          label="Change"
          value={<span className={change >= 0 ? "text-red-600" : "text-emerald-600"}>{pct(change)}</span>}
          hint={change >= 0 ? "Spending increased" : "Nice — spending dropped"}
          icon={change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        />
      </div>

      <div className="card-p">
        <h2 className="text-sm font-semibold">By category</h2>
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
