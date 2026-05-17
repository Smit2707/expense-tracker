import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api/axios";
import { ExpenseForm } from "../components/ExpenseForm";
import { ExpenseList } from "../components/ExpenseList";
import type { Category, Expense } from "../types";

const OTHER_CATEGORY = "other";
const FALLBACK_CATEGORIES = ["food", "transport", "rent", "shopping", OTHER_CATEGORY];

export default function Expenses() {
  const [items, setItems] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [expenseRes, categoryRes] = await Promise.all([
          api.get<{ items: Expense[] }>("/expenses?limit=100"),
          api.get<{ items: Category[]; defaults: string[] }>("/categories"),
        ]);
        setItems(expenseRes.data.items);

        const names = Array.from(
          new Set([
            ...categoryRes.data.defaults,
            ...categoryRes.data.items.map((c) => c.name),
            ...expenseRes.data.items.map((i) => i.category),
            OTHER_CATEGORY,
          ])
        );

        setCategories(names.slice(0, 20));
      } catch (error) {
        toast.error("Failed to load expenses or categories");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const onDelete = async (id: string) => {
    const prev = items;
    setItems(items.filter((i) => i._id !== id));
    try {
      await api.delete(`/expenses/${id}`);
      toast.success("Expense deleted");
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  const onCreated = (expense: Expense) => {
    setItems([expense, ...items]);
    setCategories((prev) => Array.from(new Set([expense.category, ...prev, OTHER_CATEGORY])).slice(0, 20));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
        <p className="mt-1 text-sm text-muted">Log purchases and review recent activity.</p>
      </div>
      <ExpenseForm categories={categories} onCreated={onCreated} />
      {loading ? (
        <div className="text-sm text-muted">Loading…</div>
      ) : (
        <ExpenseList items={items} onDelete={onDelete} />
      )}
    </div>
  );
}
