import { env } from "../config/env";

export interface CategorySpend {
  category: string;
  total: number;
}

export interface MonthlyComparison {
  currentMonthTotal: number;
  lastMonthTotal: number;
  currentByCategory: CategorySpend[];
  lastByCategory: CategorySpend[];
}

export interface MonthlyReport {
  summary: string;
  pctChange: number;
  topSpendCategories: { category: string; total: number; deltaPct: number }[];
  controlAreas: { category: string; reason: string; suggestion: string }[];
  positives: string[];
  generatedBy: "ai" | "fallback";
}

const percentChange = (current: number, prev: number): number => {
  if (prev === 0) return current === 0 ? 0 : 100;
  return ((current - prev) / prev) * 100;
};

const buildFallbackReport = (data: MonthlyComparison): MonthlyReport => {
  const lastMap = new Map(data.lastByCategory.map((c) => [c.category, c.total]));
  const ranked = [...data.currentByCategory]
    .map((c) => ({
      category: c.category,
      total: c.total,
      deltaPct: percentChange(c.total, lastMap.get(c.category) ?? 0),
    }))
    .sort((a, b) => b.total - a.total);

  const controlAreas = ranked
    .filter((r) => r.deltaPct > 15)
    .slice(0, 3)
    .map((r) => ({
      category: r.category,
      reason: `Spending in ${r.category} grew by ${r.deltaPct.toFixed(0)}% vs last month.`,
      suggestion: `Set a weekly cap for ${r.category}; review recurring or impulse purchases.`,
    }));

  const positives = ranked
    .filter((r) => r.deltaPct < -10)
    .slice(0, 2)
    .map((r) => `You cut ${r.category} by ${Math.abs(r.deltaPct).toFixed(0)}% — keep it up.`);

  const total = data.currentMonthTotal;
  const change = percentChange(data.currentMonthTotal, data.lastMonthTotal);

  return {
    summary:
      `This month you spent ${total.toFixed(2)}, which is ${change >= 0 ? "up" : "down"} ` +
      `${Math.abs(change).toFixed(1)}% versus last month.`,
    pctChange: change,
    topSpendCategories: ranked.slice(0, 5),
    controlAreas: controlAreas.length
      ? controlAreas
      : [
          {
            category: ranked[0]?.category ?? "general",
            reason: "Largest spending bucket this month.",
            suggestion: "Set a monthly budget cap and track weekly progress.",
          },
        ],
    positives,
    generatedBy: "fallback",
  };
};

const buildPrompt = (data: MonthlyComparison) => `
You are a personal finance assistant. Analyze the user's monthly spending and respond ONLY with valid JSON
matching this TypeScript type:
{
  "summary": string,
  "pctChange": number,
  "topSpendCategories": { "category": string, "total": number, "deltaPct": number }[],
  "controlAreas": { "category": string, "reason": string, "suggestion": string }[],
  "positives": string[]
}
Data (amounts in user's currency):
${JSON.stringify(data)}
Rules:
- Be concise, friendly, practical. No moralizing.
- "controlAreas" must contain 1-4 categories where the user should cut back.
- "positives" celebrates categories that decreased.
`;

export const generateMonthlyReport = async (
  data: MonthlyComparison
): Promise<MonthlyReport> => {
  if (!env.ai.apiKey) return buildFallbackReport(data);

  try {
    const resp = await fetch(`${env.ai.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.ai.apiKey}`,
      },
      body: JSON.stringify({
        model: env.ai.model,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You output strict JSON only." },
          { role: "user", content: buildPrompt(data) },
        ],
      }),
    });
    if (!resp.ok) throw new Error(`AI provider error ${resp.status}`);
    const json = (await resp.json()) as {
      choices: { message: { content: string } }[];
    };
    const content = json.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content) as Omit<MonthlyReport, "generatedBy">;
    return { ...parsed, generatedBy: "ai" };
  } catch (err) {
    console.error("[ai] falling back:", (err as Error).message);
    return buildFallbackReport(data);
  }
};
