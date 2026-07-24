import { Schema, model, Document, Types } from "mongoose";

export interface IExpense extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  amount: number;
  category: string;
  paymentMode: "UPI" | "Cash" | "Credit Card" | "Debit Card" | "Bank Transfer" | "Other";
  transactionType: "spend" | "receive";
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
    paymentMode: {
      type: String,
      required: true,
      enum: ["UPI", "Cash", "Credit Card", "Debit Card", "Bank Transfer", "Other"],
      default: "UPI",
      trim: true,
    },
    transactionType: {
      type: String,
      required: true,
      enum: ["spend", "receive"],
      default: "spend",
      trim: true,
    },
    note: { type: String, trim: true, maxlength: 280 },
    date: { type: Date, required: true, default: () => new Date(), index: true },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });

export const Expense = model<IExpense>("Expense", expenseSchema);
