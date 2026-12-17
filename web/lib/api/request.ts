import {
  apiFail,
  apiOk,
  ClientErrorCode,
  type ApiResult,
} from "./result";

type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

export type RequestApiOptions = {
  /** HTTP 오류이고 본문에 message가 없을 때 */
  fallbackErrorMessage?: string;
  /** 성공 HTTP인데 parse가 null일 때 */
  invalidResponseMessage?: string;
};

/**
 * Express `/api/v1` JSON 호출.
 * - 성공: 서버 `{ data, meta? }` 본문을 `parseSuccess`로 도메인 타입으로 변환
 * - 실패: `{ error: { code, message } }` → errorCode / errorMessage
 */
export async function requestApi<TData>(
  url: string,
  init: RequestInit | undefined,
  parseSuccess: (json: unknown) => TData | null,
  options?: RequestApiOptions,
): Promise<ApiResult<TData>> {
  const fallbackErrorMessage =
    options?.fallbackErrorMessage ?? "요청을 처리하지 못했습니다.";
  const invalidResponseMessage =
    options?.invalidResponseMessage ??
    "서버 응답 형식이 올바르지 않습니다.";

  try {
    const response = await fetch(url, init);
    const json: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const apiError = json as ApiErrorPayload | null;
      const errorCode = apiError?.error?.code ?? ClientErrorCode.HTTP;
      const errorMessage =
        apiError?.error?.message ?? `${fallbackErrorMessage}`;
        
      return apiFail(errorCode, errorMessage);
    }

    const data = parseSuccess(json);
    if (data === null) {
      return apiFail(ClientErrorCode.INVALID_RESPONSE, invalidResponseMessage);
    }

    return apiOk(data);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    return apiFail(
      ClientErrorCode.NETWORK,
      "네트워크 오류로 요청을 완료하지 못했습니다.",
    );
  }
}