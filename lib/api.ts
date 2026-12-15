import type {
  CreateScanRequest, ErrorCode, LabelDto, ProblemDetails, RecentScanDto, ScanResultDto, StageDto,
} from "./types";

export class ApiError extends Error {
  constructor(readonly code: ErrorCode, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Mất kết nối mạng hoặc máy chủ không phản hồi.");
  }
  if (!response.ok) {
    const problem: ProblemDetails = await response.json().catch(() => ({}));
    const code = problem.code ?? "INTERNAL_ERROR";
    throw new ApiError(code, code === "INTERNAL_ERROR" ? "Máy chủ đang gặp lỗi." : (problem.title ?? "Dữ liệu không hợp lệ."));
  }
  return response.json() as Promise<T>;
}

export const getStages = () => request<StageDto[]>("/api/stages");

export const getLabel = (labelCode: string) =>
  request<LabelDto>(`/api/labels/${encodeURIComponent(labelCode)}`);

export const postScan = (body: CreateScanRequest) =>
  request<ScanResultDto>("/api/scans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const getRecentScans = (scannedBy: string, limit = 20) =>
  request<RecentScanDto[]>(`/api/scans/recent?${new URLSearchParams({ scannedBy, limit: String(limit) })}`);
