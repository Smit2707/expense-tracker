export const defaultCategories = [
  "food",
  "transport",
  "rent",
  "shopping",
  "bills",
  "health",
  "entertainment",
  "education",
  "other",
] as const;

export type CategoryName = (typeof defaultCategories)[number];
