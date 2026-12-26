/**
 * API 오류 코드: 앞 2자리(유형) + 뒤 6자리(숫자), 총 8자.
 * 정의·메시지 원본: docs/02-design/api-error-codes.md
 */

export type ApiErrorDefinition = {
  /** `XX` + `######` */
  code: string;
  message: string;
  httpStatus: number;
};

/** 요청·검증·컨텍스트 — prefix `40` */
export const ApiErrors40 = {
  missingCompanyContext: {
    code: "40000001",
    message: "회사 컨텍스트가 필요합니다.",
    httpStatus: 400,
  },
  missingCompanyContextOnRequest: {
    code: "40000002",
    message: "회사 컨텍스트가 없습니다.",
    httpStatus: 400,
  },
  invalidListColumnsBody: {
    code: "40000003",
    message: "목록 컬럼 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  listColumnFixedFieldNotAllowed: {
    code: "40000004",
    message: "목록 컬럼에 고정 필드를 포함할 수 없습니다.",
    httpStatus: 400,
  },
  unknownListColumnField: {
    code: "40000005",
    message: "정의되지 않은 fieldKey입니다.",
    httpStatus: 400,
  },
  duplicateListColumnField: {
    code: "40000006",
    message: "fieldKey가 중복되었습니다.",
    httpStatus: 400,
  },
  listColumnsExceedMax: {
    code: "40000007",
    message: "목록 컬럼 개수가 허용 상한을 초과했습니다.",
    httpStatus: 400,
  },
  invalidAdminCompanyPolicyBody: {
    code: "40000008",
    message: "회사 정책 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  invalidLoginBody: {
    code: "40000009",
    message: "로그인 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  invalidChangePasswordBody: {
    code: "40000010",
    message: "비밀번호 변경 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  confirmPasswordMismatch: {
    code: "40000011",
    message: "새 비밀번호와 확인 비밀번호가 일치하지 않습니다.",
    httpStatus: 400,
  },
  newPasswordPolicyNotMet: {
    code: "40000012",
    message:
      "새 비밀번호는 8자 이상, 영문·숫자·특수문자를 모두 포함해야 합니다.",
    httpStatus: 400,
  },
  newPasswordSameAsCurrent: {
    code: "40000013",
    message: "새 비밀번호는 현재 비밀번호와 달라야 합니다.",
    httpStatus: 400,
  },
  invalidCustomerListSort: {
    code: "40000014",
    message: "고객 목록 정렬 파라미터가 올바르지 않습니다.",
    httpStatus: 400,
  },
  invalidCustomerListFilter: {
    code: "40000015",
    message: "고객 목록 필터 파라미터가 올바르지 않습니다.",
    httpStatus: 400,
  },
  duplicateCustomerListFilterField: {
    code: "40000016",
    message: "동일 fieldKey에 대한 filter가 중복되었습니다.",
    httpStatus: 400,
  },
  invalidCustomerBody: {
    code: "40000017",
    message: "고객 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  unknownCustomerField: {
    code: "40000018",
    message: "정의되지 않은 고객 fieldKey입니다.",
    httpStatus: 400,
  },
  invalidCustomerFieldValue: {
    code: "40000019",
    message: "고객 필드 값이 올바르지 않습니다.",
    httpStatus: 400,
  },
  customerFieldRequired: {
    code: "40000020",
    message: "필수 고객 필드가 누락되었거나 비어 있습니다.",
    httpStatus: 400,
  },
  customerBodyFieldNotAllowed: {
    code: "40000021",
    message: "고객 본문에 포함할 수 없는 fieldKey입니다.",
    httpStatus: 400,
  },
  invalidCustomerDeleteBody: {
    code: "40000022",
    message: "고객 삭제 요청 본문 형식이 올바르지 않습니다.",
    httpStatus: 400,
  },
  customerDeleteIdsEmpty: {
    code: "40000023",
    message: "삭제할 고객 id가 없습니다.",
    httpStatus: 400,
  },
  customerDeleteIdsExceedMax: {
    code: "40000024",
    message: "한 번에 삭제할 수 있는 고객 수를 초과했습니다.",
    httpStatus: 400,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

/** 인증 — prefix `41` */
export const ApiErrors41 = {
  invalidCredentials: {
    code: "41000001",
    message: "이메일 또는 비밀번호가 올바르지 않습니다.",
    httpStatus: 401,
  },
  noCompanyMembership: {
    code: "41000002",
    message: "소속된 회사가 없어 로그인할 수 없습니다.",
    httpStatus: 401,
  },
  authenticationRequired: {
    code: "41000003",
    message: "로그인이 필요합니다.",
    httpStatus: 401,
  },
  sessionInvalid: {
    code: "41000004",
    message: "세션이 만료되었거나 유효하지 않습니다.",
    httpStatus: 401,
  },
  currentPasswordIncorrect: {
    code: "41000005",
    message: "현재 비밀번호가 올바르지 않습니다.",
    httpStatus: 401,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

/** 권한 없음 — prefix `43` */
export const ApiErrors43 = {
  companyAdminRequired: {
    code: "43000001",
    message: "회사 관리자만 이 작업을 수행할 수 있습니다.",
    httpStatus: 403,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

/** 리소스 없음 — prefix `44` */
export const ApiErrors44 = {
  companyNotFound: {
    code: "44000001",
    message: "회사를 찾을 수 없습니다.",
    httpStatus: 404,
  },
  customerNotFound: {
    code: "44000002",
    message: "고객을 찾을 수 없습니다.",
    httpStatus: 404,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

/** 충돌·중복 — prefix `49` */
export const ApiErrors49 = {
  customerIdentifierDuplicate: {
    code: "49000001",
    message: "이미 사용 중인 고객 식별값입니다.",
    httpStatus: 409,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

/** 서버 오류 — prefix `50` */
export const ApiErrors50 = {
  internal: {
    code: "50000001",
    message: "요청 처리 중 오류가 발생했습니다.",
    httpStatus: 500,
  },
  customerListFailed: {
    code: "50000002",
    message: "고객 목록 조회에 실패했습니다.",
    httpStatus: 500,
  },
  companyListColumnsFailed: {
    code: "50000003",
    message: "목록 컬럼 조회에 실패했습니다.",
    httpStatus: 500,
  },
  companyListColumnsUpdateFailed: {
    code: "50000004",
    message: "목록 컬럼 저장에 실패했습니다.",
    httpStatus: 500,
  },
  adminCompanyPolicyUpdateFailed: {
    code: "50000005",
    message: "회사 정책 저장에 실패했습니다.",
    httpStatus: 500,
  },
  authLoginFailed: {
    code: "50000006",
    message: "로그인 처리에 실패했습니다.",
    httpStatus: 500,
  },
  authMeFailed: {
    code: "50000007",
    message: "내 정보 조회에 실패했습니다.",
    httpStatus: 500,
  },
  authChangePasswordFailed: {
    code: "50000008",
    message: "비밀번호 변경에 실패했습니다.",
    httpStatus: 500,
  },
  customerDetailFailed: {
    code: "50000009",
    message: "고객 상세 조회에 실패했습니다.",
    httpStatus: 500,
  },
  customerCreateFailed: {
    code: "50000010",
    message: "고객 등록에 실패했습니다.",
    httpStatus: 500,
  },
  customerUpdateFailed: {
    code: "50000011",
    message: "고객 수정에 실패했습니다.",
    httpStatus: 500,
  },
  customerDeleteFailed: {
    code: "50000012",
    message: "고객 삭제에 실패했습니다.",
    httpStatus: 500,
  },
} as const satisfies Record<string, ApiErrorDefinition>;

export const ApiErrorCatalog = {
  ...ApiErrors40,
  ...ApiErrors41,
  ...ApiErrors43,
  ...ApiErrors44,
  ...ApiErrors49,
  ...ApiErrors50,
} as const;

export type ApiErrorKey = keyof typeof ApiErrorCatalog;

export class ApiError extends Error {
  readonly definition: ApiErrorDefinition;

  constructor(definition: ApiErrorDefinition) {
    super(definition.message);
    this.name = "ApiError";
    this.definition = definition;
  }
}