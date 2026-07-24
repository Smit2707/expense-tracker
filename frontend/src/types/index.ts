export type Role = "admin" | "user";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Expense {
  _id: string;
  amount: number;
  category: string;
  paymentMode: "UPI" | "Cash" | "Credit Card" | "Debit Card" | "Bank Transfer" | "Other";
  transactionType: "spend" | "receive";
  note?: string;
  date: string;
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  color?: string;
}

export interface Summary {
  currentMonth: {
    total: number;
    spend: number;
    receive: number;
    byCategory: { category: string; total: number; count: number }[];
  };
  lastMonth: {
    total: number;
    spend: number;
    receive: number;
    byCategory: { category: string; total: number }[];
  };
}

export interface MonthlyReport {
  summary: string;
  pctChange: number;
  topSpendCategories: { category: string; total: number; deltaPct: number }[];
  controlAreas: { category: string; reason: string; suggestion: string }[];
  positives: string[];
  generatedBy: "ai" | "fallback";
}
