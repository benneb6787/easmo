/**
 * Server Action UI 결과 (docs/04-development/web-layer-conventions.md §2.4)
 */
export type ActionResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; errorCode?: string; message: string };

export function actionOk<TData>(data: TData): ActionResult<TData> {
    return { ok: true, data };
}

export function actionFail(message: string, errorCode?: string): ActionResult<never> {
  return { ok: false, errorCode, message };
}