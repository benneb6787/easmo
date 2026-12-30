export type ActionResult<TData> = {
    ok: true;
    data: TData;
} | {
    ok: false;
    errorCode?: string;
    errorMessage: string;
}

export function actionOk<TData>(data: TData): ActionResult<TData> {
    return { ok: true, data };
}

export function actionFail(
    errorMessage: string, 
    errorCode?: string
): ActionResult<never> {
    return { ok: false, errorCode, errorMessage };
}