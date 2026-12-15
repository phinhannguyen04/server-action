export type StageDto = { code: string; sortOrder: number };

export type OrderDto = {
  id: string;
  file: string;
  tab: string;
  season: string;
  poNumber: string;
  modelName: string;
  article: string;
  size: string;
  purpose: string;
  shipQtyText: string;
  devQtyText: string;
  labelQty: number | null;
};

export type ProgressDto = {
  labelQty: number | null;
  countedTotal: number;
  byStage: { stageCode: string; quantity: number }[];
};

export type LabelDto = {
  labelCode: string;
  seqNo: number;
  stageCode: string | null;
  countedAt: string | null;
  scanCount: number;
  lastScannedAt: string | null;
  order: OrderDto;
  progress: ProgressDto;
};

export type CreateScanRequest = { labelCode: string; stageCode: string; scannedBy: string };

export type ScanOutcome = "COUNTED" | "ALREADY_COUNTED_SAME_STAGE" | "ALREADY_COUNTED_OTHER_STAGE";

export type ScanResultDto = {
  outcome: ScanOutcome;
  selectedStage: string;
  scannedAt: string;
  label: LabelDto;
};

export type RecentScanDto = {
  scannedAt: string;
  scannedBy: string | null;
  labelCode: string;
  selectedStage: string;
  isCounted: boolean;
  stageCode: string | null;
  poNumber: string;
  modelName: string;
  article: string;
  size: string;
};

export type ErrorCode = "VALIDATION_ERROR" | "STAGE_INVALID" | "LABEL_NOT_FOUND" | "INTERNAL_ERROR" | "NETWORK_ERROR";

export type ProblemDetails = { title?: string; status?: number; code?: ErrorCode };
