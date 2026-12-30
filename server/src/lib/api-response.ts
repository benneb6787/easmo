import type { Response } from "express";
import type { ApiErrorDefinition } from "./api-error-codes.js";

export type ListMeta = {
  pageIndex: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
};

export function sendSuccess<T>(
  res: Response,
  data: T,
  meta?: ListMeta,
  status = 200,
) {
  if (meta) {
    res.status(status).json({ data, meta });
    return;
  }
  res.status(status).json({ data });
}

/** 카탈로그 정의로 오류 응답 */
export function sendApiError(
  res: Response,
  definition: ApiErrorDefinition,
  details?: unknown[],
) {
  res.status(definition.httpStatus).json({
    error: {
      code: definition.code,
      message: definition.message,
      details: details ?? [],
    },
  });
}