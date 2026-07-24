import { useState, FormEvent } from "react";
import toast from "react-hot-toast";
import { api } from "../api/axios";
import type { Expense } from "../types";

interface Props {
  onCreated: (e: Expense) => void;
  categories: string[];
}

const OTHER_CATEGORY = "other";

export const ExpenseForm = ({ onCreated, categories }: Props) => {
  const formCategories = categories.includes(OTHER_CATEGORY)
    ? categories
    : [...categories, OTHER_CATEGORY];
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(formCategories[0] ?? "");
  const [customCategory, setCustomCategory] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [transactionType, setTransactionType] = useState<"spend" | "receive">("spend");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const category = selectedCategory === OTHER_CATEGORY ? customCategory.trim() : selectedCategory;
    if (!amount || !category) return toast.error("Amount and category are required");
    setBusy(true);
    try {
      const r = await api.post<{ expense: Expense }>("/expenses", {
        amount: Number(amount),
        category,
        paymentMode,
        transactionType,
        note: note || undefined,
        date: new Date(date).toISOString(),
      });
      onCreated(r.data.expense);
      setAmount("");
      setNote("");
      setCustomCategory("");
      setPaymentMode("UPI");
      setTransactionType("spend");
      setSelectedCategory(formCategories[0] ?? "");
      toast.success("Expense added");
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message ?? "Failed to add");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card-p space-y-4">
      <h2 className="text-sm font-semibold">Quick add</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
        <div>
          <label className="label">Amount</label>
          <input className="input" type="number" min="0" step="0.01"
            value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label htmlFor="expense-category" className="label">Category</label>
          <select
            id="expense-category"
            className="input"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Select category</option>
            {formCategories.map((c) => (
              <option key={c} value={c}>
                {c === OTHER_CATEGORY ? "Other" : c}
              </option>
            ))}
          </select>
          {selectedCategory === OTHER_CATEGORY && (
            <input
              className="input mt-2"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Enter new category"
              aria-label="Other category"
            />
          )}
        </div>
        <div>
          <label htmlFor="expense-payment-mode" className="label">Payment mode</label>
          <select
            id="expense-payment-mode"
            className="input"
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
          >
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="expense-transaction-type" className="label">Type</label>
          <select
            id="expense-transaction-type"
            className="input"
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value as "spend" | "receive")}
          >
            <option value="spend">Spend</option>
            <option value="receive">Receive</option>
          </select>
        </div>
        <div>
          <label htmlFor="expense-date" className="label">Date</label>
          <input
            id="expense-date"
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Note</label>
          <input className="input" value={note}
            onChange={(e) => setNote(e.target.value)} placeholder="optional" />
        </div>
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Add expense"}
        </button>
      </div>
    </form>
  );
};
