import { Schema, model, Document, Types } from "mongoose";

export interface IExpense extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  amount: number;
  category: string;
  note?: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, maxlength: 60, index: true },
    note: { type: String, trim: true, maxlength: 280 },
    date: { type: Date, required: true, default: () => new Date(), index: true },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });

export const Expense = model<IExpense>("Expense", expenseSchema);
