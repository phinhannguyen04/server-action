// Dùng được ở cả client và server, nên KHÔNG import database ở đây
export const STAGES = ["A", "B", "C", "D", "E", "F"] as const;

export type Stage = (typeof STAGES)[number];

export type Shoe = {
  code: string;
  name: string;
  color: string;
  size: string;
} & Record<Stage, number>;
