import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Expense } from "../types";
import { currency, fmtDate } from "../lib/format";
import { ConfirmModal } from "./ConfirmModal";

interface Props {
  items: Expense[];
  onDelete: (id: string) => void;
}

export const ExpenseList = ({ items, onDelete }: Props) => {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  if (!items.length)
    return (
      <div className="card-p text-center text-sm text-muted">
        No expenses yet. Add your first one above.
      </div>
    );

  return (
    <>
      <div className="card divide-y divide-line">
        {items.map((e) => {
          const isReceive = e.transactionType === "receive";
          return (
            <div key={e._id} className="flex items-center justify-between px-5 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">{e.category}</span>
                  <span className={`chip ${isReceive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                    {isReceive ? "Receive" : "Spend"}
                  </span>
                  <span className="chip">{e.paymentMode}</span>
                  <span className="truncate text-sm">{e.note || "—"}</span>
                </div>
                <div className="mt-0.5 text-xs text-muted">{fmtDate(e.date)}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className={`text-sm font-semibold tabular-nums ${isReceive ? "text-emerald-600" : "text-slate-800"}`}>
                  {isReceive ? `+${currency(e.amount)}` : `-${currency(e.amount)}`}
                </div>
                <button
                  onClick={() => setPendingDeleteId(e._id)}
                  className="btn-ghost px-2 py-1"
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(pendingDeleteId)}
        title="Delete expense"
        description="This action cannot be undone. Do you want to remove this expense?"
        confirmLabel="Delete"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (pendingDeleteId) onDelete(pendingDeleteId);
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </>
  );
};
