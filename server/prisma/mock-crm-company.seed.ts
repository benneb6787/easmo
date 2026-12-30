/**
 * EASMO CRM 목업 시드
 *
 * - 테넌트 `co_easmo_demo`: 관리자·멤버 / 고객 1,000 — 식별 `companyCustomerId`(라벨 고객 ID), 이메일·전화 nullable
 * - 테넌트 `co_partner_retail`: 관리자·멤버 @partner.kr / 고객 50 — 식별 이메일(전원 보유)
 *
 * 계정(비밀번호 공통 `Demo1234!`):
 * - demo.admin@easmo.kr · demo.member@easmo.kr — 데모 마케팅
 * - demo.admin@partner.kr · demo.member@partner.kr — 파트너 리테일
 *
 * 실행: server 디렉터리에서 `npx prisma db seed` 또는 `npm run db:seed`
 * 고객·정책 재생성: `SEED_FORCE=1` (PowerShell: `$env:SEED_FORCE='1'; npm run db:seed`)
 * 회사/사용자 PK를 바꾼 뒤에는 기존 `mock_*` 행이 남을 수 있음 — 필요 시 DB reset 후 시드.
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  ConsentChannel,
  ConsentStatus,
  DuplicateHandling,
  FieldDataType,
  FieldStorageKind,
  Role,
} from "../src/generated/prisma/client.js";
import { hashPassword } from "../src/lib/password.js";
import { COMPANY_CUSTOMER_ID_FIELD_KEY } from "../src/constants/company-customer-field-keys.js";

/** API·UI 개발 시 참조할 고정 식별자 */
export const MOCK_KEYS = {
  companyId: "co_easmo_demo",
  userId: "usr_easmo_admin",
  companyUserId: "cu_easmo_admin",
  userEmail: "demo.admin@easmo.kr",
  /** 로그인 비밀번호(목업): `Demo1234!` — bcrypt */
  userPasswordPlain: "Demo1234!",
  fieldKeys: {
    name: "name",
    email: "email",
    phone: "phone",
    companyCustomerId: COMPANY_CUSTOMER_ID_FIELD_KEY,
    /** 신규고객여부 — codes: New, Visit (구 VIP 등급 customerGrade 의미) */
    newCustomerVisit: "newCustomerVisit",
    /** 고객 등급 — 로열티 티어 (구 loyaltyProgram fieldKey) */
    customerGrade: "customerGrade",
    region: "region",
    loginCount30d: "loginCount30d",
    purchaseCount30d: "purchaseCount30d",
    pointBalance: "pointBalance",
    totalOrderCount: "totalOrderCount",
    avgPurchaseAmount30d: "avgPurchaseAmount30d",
    stayMinutes30d: "stayMinutes30d",
    pageViewCount30d: "pageViewCount30d",
    gender: "gender",
    preferredChannel: "preferredChannel",
    lifecycleStage: "lifecycleStage",
    interestCategory: "interestCategory",
    acquisitionSource: "acquisitionSource",
    primaryPayment: "primaryPayment",
    appInstalled: "appInstalled",
    purchaseAmountBand: "purchaseAmountBand",
    ageBand: "ageBand",
    emailConsent: "emailConsent",
    smsConsent: "smsConsent",
    kakaoConsent: "kakaoConsent",
  } as const,
  customerCount: 1000,
} as const;

/** 동일 테넌트(`co_easmo_demo`) 일반 사용자 */
export const MOCK_KEYS_MEMBER = {
  companyId: MOCK_KEYS.companyId,
  userId: "usr_easmo_member",
  companyUserId: "cu_easmo_member",
  userEmail: "demo.member@easmo.kr",
  userName: "이서연",
  userPasswordPlain: MOCK_KEYS.userPasswordPlain,
} as const;

/** 별도 테넌트 · 소규모 고객(이메일 식별) */
export const MOCK_KEYS_PARTNER = {
  companyId: "co_partner_retail",
  companyName: "파트너 리테일 주식회사",
  userId: "usr_partner_admin",
  companyUserId: "cu_partner_admin",
  userEmail: "demo.admin@partner.kr",
  userName: "박준호",
  userPasswordPlain: MOCK_KEYS.userPasswordPlain,
  customerCount: 50,
  customerEmailDomain: "mail.partner.kr",
} as const;

export const MOCK_KEYS_PARTNER_MEMBER = {
  companyId: MOCK_KEYS_PARTNER.companyId,
  userId: "usr_partner_member",
  companyUserId: "cu_partner_member",
  userEmail: "demo.member@partner.kr",
  userName: "정하은",
  userPasswordPlain: MOCK_KEYS.userPasswordPlain,
} as const;

const CONSENT_STATUS_OPTIONS = [
  { code: "OPT_IN", label: "동의" },
  { code: "OPT_OUT", label: "미동의" },
] as const;

const NEW_CUSTOMER_VISIT_OPTIONS = [
  { code: "New", label: "신규" },
  { code: "Visit", label: "재방문" },
] as const;

const NEW_CUSTOMER_VISIT_CODES = NEW_CUSTOMER_VISIT_OPTIONS.map((o) => o.code);

const SIDO_OPTIONS = [
  { code: "SEOUL", label: "서울특별시" },
  { code: "BUSAN", label: "부산광역시" },
  { code: "DAEGU", label: "대구광역시" },
  { code: "INCHEON", label: "인천광역시" },
  { code: "DAEJEON", label: "대전광역시" },
  { code: "ULSAN", label: "울산광역시" },
  { code: "SEJONG", label: "세종특별자치시" },
  { code: "GYEONGGI", label: "경기도" },
  { code: "GANGWON", label: "강원특별자치도" },
  { code: "CHUNGBUK", label: "충청북도" },
  { code: "CHUNGNAM", label: "충청남도" },
  { code: "JEONBUK", label: "전북특별자치도" },
  { code: "JEONNAM_GWANGJU", label: "전남광주통합특별시" },
  { code: "GYEONGBUK", label: "경상북도" },
  { code: "GYEONGNAM", label: "경상남도" },
  { code: "JEJU", label: "제주특별자치도" },
] as const;

const SIDO_CODES = SIDO_OPTIONS.map((o) => o.code);

const PREFERRED_CHANNEL_OPTIONS = [
  { code: "EMAIL", label: "이메일" },
  { code: "SMS", label: "문자" },
  { code: "KAKAO", label: "카카오" },
  { code: "PUSH", label: "앱 푸시" },
  { code: "NONE", label: "선호 없음" },
] as const;

const LIFECYCLE_OPTIONS = [
  { code: "LEAD", label: "잠재" },
  { code: "ACTIVE", label: "활성" },
  { code: "AT_RISK", label: "이탈 위험" },
  { code: "CHURNED", label: "이탈" },
  { code: "WINBACK", label: "복귀" },
] as const;

const INTEREST_CATEGORY_OPTIONS = [
  { code: "FASHION", label: "패션" },
  { code: "BEAUTY", label: "뷰티" },
  { code: "FOOD", label: "식품" },
  { code: "HOME", label: "홈/리빙" },
  { code: "DIGITAL", label: "디지털" },
  { code: "KIDS", label: "키즈" },
] as const;

const ACQUISITION_SOURCE_OPTIONS = [
  { code: "ORGANIC", label: "자연 유입" },
  { code: "PAID_AD", label: "유료 광고" },
  { code: "REFERRAL", label: "추천" },
  { code: "OFFLINE_STORE", label: "오프라인 매장" },
  { code: "EVENT", label: "이벤트" },
  { code: "IMPORT", label: "가져오기" },
] as const;

const PRIMARY_PAYMENT_OPTIONS = [
  { code: "CARD", label: "신용/체크카드" },
  { code: "TRANSFER", label: "계좌이체" },
  { code: "KAKAO_PAY", label: "카카오페이" },
  { code: "NAVER_PAY", label: "네이버페이" },
  { code: "POINT", label: "포인트" },
] as const;

const APP_INSTALLED_OPTIONS = [
  { code: "YES", label: "설치" },
  { code: "NO", label: "미설치" },
] as const;

const PURCHASE_AMOUNT_BAND_OPTIONS = [
  { code: "UNDER_50K", label: "5만원 미만" },
  { code: "50K_200K", label: "5~20만원" },
  { code: "200K_500K", label: "20~50만원" },
  { code: "OVER_500K", label: "50만원 이상" },
] as const;

const AGE_BAND_OPTIONS = [
  { code: "TEENS", label: "10대" },
  { code: "TWENTIES", label: "20대" },
  { code: "THIRTIES", label: "30대" },
  { code: "FORTIES", label: "40대" },
  { code: "FIFTIES_PLUS", label: "50대 이상" },
] as const;

const GENDER_OPTIONS = [
  { code: "M", label: "남성" },
  { code: "F", label: "여성" },
  { code: "OTHER", label: "기타" },
  { code: "UNKNOWN", label: "미입력" },
] as const;

const CUSTOMER_GRADE_OPTIONS = [
  { code: "NONE", label: "미가입" },
  { code: "BASIC", label: "베이직" },
  { code: "SILVER", label: "실버" },
  { code: "GOLD", label: "골드" },
  { code: "PLATINUM", label: "플래티넘" },
] as const;

/** 이전 시드 fieldKey — DB 메타·attribute 정리용 */
const RETIRED_MOCK_FIELD_KEYS = [
  "loyaltyProgram",
  "memberType",
  "npsBand",
  "subscriptionPlan",
  "marketingPersona",
  "emailOpenCount30d",
  "cartAddCount30d",
] as const;

/** CustomerAttribute.key — 시드에서 관리하는 ATTRIBUTE 필드만 */
const ATTRIBUTE_FIELD_KEYS: string[] = [
  MOCK_KEYS.fieldKeys.newCustomerVisit,
  MOCK_KEYS.fieldKeys.customerGrade,
  MOCK_KEYS.fieldKeys.region,
  MOCK_KEYS.fieldKeys.loginCount30d,
  MOCK_KEYS.fieldKeys.purchaseCount30d,
  MOCK_KEYS.fieldKeys.pointBalance,
  MOCK_KEYS.fieldKeys.totalOrderCount,
  MOCK_KEYS.fieldKeys.avgPurchaseAmount30d,
  MOCK_KEYS.fieldKeys.stayMinutes30d,
  MOCK_KEYS.fieldKeys.pageViewCount30d,
  MOCK_KEYS.fieldKeys.gender,
  MOCK_KEYS.fieldKeys.preferredChannel,
  MOCK_KEYS.fieldKeys.lifecycleStage,
  MOCK_KEYS.fieldKeys.interestCategory,
  MOCK_KEYS.fieldKeys.acquisitionSource,
  MOCK_KEYS.fieldKeys.primaryPayment,
  MOCK_KEYS.fieldKeys.appInstalled,
  MOCK_KEYS.fieldKeys.purchaseAmountBand,
  MOCK_KEYS.fieldKeys.ageBand,
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

function padCustomerNo(n: number) {
  return String(n).padStart(6, "0");
}

const KOREAN_FAMILY_NAMES = [
  "김",
  "이",
  "박",
  "최",
  "정",
  "강",
  "조",
  "윤",
  "장",
  "임",
  "한",
  "오",
  "서",
  "신",
  "권",
  "황",
  "안",
  "송",
  "류",
  "전",
] as const;

const KOREAN_GIVEN_NAMES = [
  "민준",
  "서연",
  "도윤",
  "지우",
  "예준",
  "하윤",
  "주원",
  "지민",
  "건우",
  "수아",
  "현우",
  "서윤",
  "우진",
  "지안",
  "선우",
  "유나",
  "연우",
  "채원",
  "민재",
  "지유",
  "승현",
  "다은",
  "준서",
  "소율",
  "시우",
  "나윤",
  "태양",
  "수빈",
  "윤서",
  "재윤",
] as const;

function koreanPersonalName(customerNo: number, salt = 0): string {
  const n = customerNo + salt;
  const family = KOREAN_FAMILY_NAMES[n % KOREAN_FAMILY_NAMES.length]!;
  const given =
    KOREAN_GIVEN_NAMES[Math.floor(n / KOREAN_FAMILY_NAMES.length + salt) % KOREAN_GIVEN_NAMES.length]!;
  return `${family}${given}`;
}

function formatDomesticPhone(customerNo: number): string {
  const tail = String(1_000_0000 + (customerNo % 9_000_000)).slice(-8);
  return `010${tail}`;
}

type CustomerSeedProfile = "easmo" | "partner";

/** 고객 번호·필드별로 동일하게 나오는 포함 확률(%) */
function seedInclude(customerNo: number, fieldKey: string, percent: number): boolean {
  let h = customerNo * 31;
  for (let i = 0; i < fieldKey.length; i++) {
    h = (h * 33 + fieldKey.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 100 < percent;
}

function pickCode<T extends string>(
  customerNo: number,
  fieldKey: string,
  codes: readonly T[],
): T {
  let h = customerNo * 17;
  for (let i = 0; i < fieldKey.length; i++) {
    h = (h * 19 + fieldKey.charCodeAt(i)) | 0;
  }
  return codes[Math.abs(h) % codes.length]!;
}

type SparseAttr = {
  id: string;
  companyId: string;
  customerId: string;
  key: string;
  value: string;
};

const PARTNER_ATTRIBUTE_FIELD_KEYS: string[] = [
  MOCK_KEYS.fieldKeys.customerGrade,
  MOCK_KEYS.fieldKeys.region,
  MOCK_KEYS.fieldKeys.interestCategory,
  MOCK_KEYS.fieldKeys.lifecycleStage,
];

function buildSparseAttributesForCustomer(
  customerNo: number,
  customerId: string,
  companyId: string,
  profile: CustomerSeedProfile,
): SparseAttr[] {
  const fk = MOCK_KEYS.fieldKeys;
  const rows: SparseAttr[] = [];
  const allowedKeys =
    profile === "partner"
      ? new Set(PARTNER_ATTRIBUTE_FIELD_KEYS)
      : new Set(ATTRIBUTE_FIELD_KEYS);

  const push = (key: string, value: string, fillPercent: number) => {
    if (!allowedKeys.has(key)) {
      return;
    }
    const partnerBoost = profile === "partner" ? 12 : 0;
    if (!seedInclude(customerNo, key, Math.min(99, fillPercent + partnerBoost))) {
      return;
    }
    rows.push({
      id: `${customerId}_attr_${key}`,
      companyId,
      customerId,
      key,
      value,
    });
  };

  push(
    fk.newCustomerVisit,
    pickCode(customerNo, fk.newCustomerVisit, NEW_CUSTOMER_VISIT_CODES),
    48,
  );
  push(
    fk.customerGrade,
    pickCode(
      customerNo,
      fk.customerGrade,
      CUSTOMER_GRADE_OPTIONS.map((o) => o.code),
    ),
    34,
  );
  push(
    fk.region,
    pickCode(customerNo, fk.region, SIDO_CODES),
    42,
  );
  push(fk.loginCount30d, String((customerNo * 7) % 46), 38);
  push(fk.purchaseCount30d, String((customerNo * 3) % 13), 35);
  push(fk.pointBalance, String((customerNo * 131) % 50_000), 36);
  push(fk.totalOrderCount, String((customerNo * 11) % 120), 40);
  push(
    fk.avgPurchaseAmount30d,
    String(15_000 + ((customerNo * 17) % 485) * 1_000),
    33,
  );
  push(fk.stayMinutes30d, String((customerNo * 23) % 480), 35);
  push(fk.pageViewCount30d, String((customerNo * 13) % 200), 37);
  push(
    fk.gender,
    pickCode(customerNo, fk.gender, GENDER_OPTIONS.map((o) => o.code)),
    45,
  );
  push(
    fk.preferredChannel,
    pickCode(
      customerNo,
      fk.preferredChannel,
      PREFERRED_CHANNEL_OPTIONS.map((o) => o.code),
    ),
    36,
  );
  push(
    fk.lifecycleStage,
    pickCode(
      customerNo,
      fk.lifecycleStage,
      LIFECYCLE_OPTIONS.map((o) => o.code),
    ),
    44,
  );
  push(
    fk.interestCategory,
    pickCode(
      customerNo,
      fk.interestCategory,
      INTEREST_CATEGORY_OPTIONS.map((o) => o.code),
    ),
    33,
  );
  push(
    fk.acquisitionSource,
    pickCode(
      customerNo,
      fk.acquisitionSource,
      ACQUISITION_SOURCE_OPTIONS.map((o) => o.code),
    ),
    37,
  );
  push(
    fk.primaryPayment,
    pickCode(
      customerNo,
      fk.primaryPayment,
      PRIMARY_PAYMENT_OPTIONS.map((o) => o.code),
    ),
    32,
  );
  push(
    fk.appInstalled,
    pickCode(
      customerNo,
      fk.appInstalled,
      APP_INSTALLED_OPTIONS.map((o) => o.code),
    ),
    41,
  );
  push(
    fk.purchaseAmountBand,
    pickCode(
      customerNo,
      fk.purchaseAmountBand,
      PURCHASE_AMOUNT_BAND_OPTIONS.map((o) => o.code),
    ),
    30,
  );
  push(
    fk.ageBand,
    pickCode(customerNo, fk.ageBand, AGE_BAND_OPTIONS.map((o) => o.code)),
    39,
  );
  return rows;
}

async function removeRetiredMockFieldMeta(companyId: string) {
  const keys = [...RETIRED_MOCK_FIELD_KEYS];
  await prisma.customerAttribute.deleteMany({
    where: { companyId, key: { in: keys } },
  });
  await prisma.companyListColumn.deleteMany({
    where: { companyId, fieldKey: { in: keys } },
  });
  await prisma.companyCustomerField.deleteMany({
    where: { companyId, fieldKey: { in: keys } },
  });
}

type MockUserSeed = {
  userId: string;
  companyUserId: string;
  email: string;
  name: string;
  companyId: string;
  role: Role;
  canApproveCampaign: boolean;
};

async function upsertMockUserAccount(user: MockUserSeed) {
  const passwordHash = await hashPassword(MOCK_KEYS.userPasswordPlain);

  const existingByEmail = await prisma.user.findUnique({
    where: { email: user.email },
    select: { id: true },
  });
  const userId = existingByEmail?.id ?? user.userId;

  await prisma.user.upsert({
    where: { email: user.email },
    create: {
      id: user.userId,
      email: user.email,
      name: user.name,
      passwordHash,
    },
    update: {
      name: user.name,
      passwordHash,
    },
  });

  const companyUser = await prisma.companyUser.upsert({
    where: {
      companyId_userId: { companyId: user.companyId, userId },
    },
    create: {
      id: user.companyUserId,
      companyId: user.companyId,
      userId,
      role: user.role,
    },
    update: { role: user.role },
  });

  await prisma.userPermission.upsert({
    where: { companyUserId: companyUser.id },
    create: {
      companyUserId: companyUser.id,
      canApproveCampaign: user.canApproveCampaign,
    },
    update: { canApproveCampaign: user.canApproveCampaign },
  });
}

async function seedCompanyPolicy(
  companyId: string,
  customerIdentifierField: string,
) {
  await prisma.companyPolicy.upsert({
    where: { companyId },
    create: {
      companyId,
      approvalRequired: false,
      customerIdentifierField,
      importDuplicateHandling: DuplicateHandling.UPDATE,
    },
    update: {
      customerIdentifierField,
    },
  });
}

type TenantFieldMetadataOptions = {
  includeCompanyCustomerId: boolean;
  listColumnFieldKeys: string[];
  attributeDefs: readonly (typeof EASMO_ATTRIBUTE_FIELD_DEFS)[number][];
};

const coreFieldDefsBase = (fieldKeys: (typeof MOCK_KEYS)["fieldKeys"]) =>
  [
    {
      fieldKey: MOCK_KEYS.fieldKeys.name,
      label: "고객명",
      storageKind: FieldStorageKind.CORE,
      dataType: FieldDataType.TEXT,
      coreColumn: "name",
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.email,
      label: "이메일",
      storageKind: FieldStorageKind.CORE,
      dataType: FieldDataType.TEXT,
      coreColumn: "email",
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.phone,
      label: "전화번호",
      storageKind: FieldStorageKind.CORE,
      dataType: FieldDataType.TEXT,
      coreColumn: "phone",
      segmentable: true,
    },
  ] as const;

const EASMO_ATTRIBUTE_FIELD_DEFS = [
    {
      fieldKey: MOCK_KEYS.fieldKeys.newCustomerVisit,
      label: "신규 고객 여부",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...NEW_CUSTOMER_VISIT_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.customerGrade,
      label: "고객 등급",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...CUSTOMER_GRADE_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.region,
      label: "지역",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...SIDO_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.loginCount30d,
      label: "최근 30일 접속 횟수",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.purchaseCount30d,
      label: "최근 30일 구매 건수",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.pointBalance,
      label: "보유 포인트",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.totalOrderCount,
      label: "누적 주문 건수",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.avgPurchaseAmount30d,
      label: "최근 30일 평균 구매 금액",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.stayMinutes30d,
      label: "최근 30일 체류시간(분)",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.pageViewCount30d,
      label: "최근 30일 페이지뷰",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.NUMBER,
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.gender,
      label: "성별",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...GENDER_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.preferredChannel,
      label: "선호 채널",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...PREFERRED_CHANNEL_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.lifecycleStage,
      label: "라이프사이클",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...LIFECYCLE_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.interestCategory,
      label: "관심 카테고리",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...INTEREST_CATEGORY_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.acquisitionSource,
      label: "유입 경로",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...ACQUISITION_SOURCE_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.primaryPayment,
      label: "주 결제 수단",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...PRIMARY_PAYMENT_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.appInstalled,
      label: "앱 설치",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...APP_INSTALLED_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.purchaseAmountBand,
      label: "최근 구매 금액대",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...PURCHASE_AMOUNT_BAND_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: MOCK_KEYS.fieldKeys.ageBand,
      label: "연령대",
      storageKind: FieldStorageKind.ATTRIBUTE,
      dataType: FieldDataType.ENUM,
      options: [...AGE_BAND_OPTIONS],
      segmentable: true,
    },
  ] as const;

const PARTNER_ATTRIBUTE_FIELD_DEFS = EASMO_ATTRIBUTE_FIELD_DEFS.filter((def) =>
  PARTNER_ATTRIBUTE_FIELD_KEYS.includes(def.fieldKey),
);

/** 회사 공통: `CustomerConsent` 채널과 1:1 `consentChannel` */
const consentFieldDefs = (fieldKeys: (typeof MOCK_KEYS)["fieldKeys"]) =>
  [
    {
      fieldKey: fieldKeys.emailConsent,
      label: "이메일 수신 동의",
      storageKind: FieldStorageKind.CONSENT,
      dataType: FieldDataType.ENUM,
      consentChannel: ConsentChannel.EMAIL,
      options: [...CONSENT_STATUS_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: fieldKeys.smsConsent,
      label: "SMS 수신 동의",
      storageKind: FieldStorageKind.CONSENT,
      dataType: FieldDataType.ENUM,
      consentChannel: ConsentChannel.SMS,
      options: [...CONSENT_STATUS_OPTIONS],
      segmentable: true,
    },
    {
      fieldKey: fieldKeys.kakaoConsent,
      label: "카카오 수신 동의",
      storageKind: FieldStorageKind.CONSENT,
      dataType: FieldDataType.ENUM,
      consentChannel: ConsentChannel.KAKAO,
      options: [...CONSENT_STATUS_OPTIONS],
      segmentable: true,
    },
  ] as const;

async function seedCompanyFieldMetadata(
  companyId: string,
  options: TenantFieldMetadataOptions,
) {
  const { fieldKeys } = MOCK_KEYS;
  const fieldDefs = [
    ...coreFieldDefsBase(fieldKeys),
    ...(options.includeCompanyCustomerId
      ? [
          {
            fieldKey: fieldKeys.companyCustomerId,
            label: "고객 ID",
            storageKind: FieldStorageKind.CORE,
            dataType: FieldDataType.TEXT,
            coreColumn: "externalId",
            segmentable: true,
          },
        ]
      : []),
    ...options.attributeDefs,
    ...consentFieldDefs(fieldKeys),
  ];

  const fieldKeysInUse = new Set(fieldDefs.map((d) => d.fieldKey));

  for (const def of fieldDefs) {
    const consentChannel =
      "consentChannel" in def ? def.consentChannel : null;
    await prisma.companyCustomerField.upsert({
      where: {
        companyId_fieldKey: { companyId, fieldKey: def.fieldKey },
      },
      create: {
        companyId,
        fieldKey: def.fieldKey,
        label: def.label,
        storageKind: def.storageKind,
        dataType: def.dataType,
        coreColumn: "coreColumn" in def ? def.coreColumn : null,
        consentChannel,
        options: "options" in def ? def.options : undefined,
        segmentable: def.segmentable,
      },
      update: {
        label: def.label,
        storageKind: def.storageKind,
        dataType: def.dataType,
        coreColumn: "coreColumn" in def ? def.coreColumn : null,
        consentChannel,
        options: "options" in def ? def.options : undefined,
        segmentable: def.segmentable,
      },
    });
  }

  await prisma.companyCustomerField.deleteMany({
    where: {
      companyId,
      fieldKey: { notIn: [...fieldKeysInUse] },
    },
  });

  const listColumnFieldKeys = options.listColumnFieldKeys;

  for (let sortOrder = 0; sortOrder < listColumnFieldKeys.length; sortOrder++) {
    const fieldKey = listColumnFieldKeys[sortOrder]!;
    await prisma.companyListColumn.upsert({
      where: {
        companyId_fieldKey: { companyId, fieldKey },
      },
      create: { companyId, fieldKey, sortOrder },
      update: { sortOrder },
    });
  }

  await prisma.companyListColumn.deleteMany({
    where: {
      companyId,
      fieldKey: { notIn: [...listColumnFieldKeys] },
    },
  });
}

async function seedCompanyTenant(
  companyId: string,
  companyName: string,
  policy: { customerIdentifierField: string; metadata: TenantFieldMetadataOptions },
) {
  await removeRetiredMockFieldMeta(companyId);

  await prisma.company.upsert({
    where: { id: companyId },
    create: { id: companyId, name: companyName },
    update: { name: companyName },
  });

  await seedCompanyPolicy(companyId, policy.customerIdentifierField);
  await seedCompanyFieldMetadata(companyId, policy.metadata);
}

async function seedTenantAndFields() {
  const { companyId, userId, companyUserId, userEmail } = MOCK_KEYS;

  const { fieldKeys } = MOCK_KEYS;
  await seedCompanyTenant(companyId, "데모 마케팅 주식회사", {
    customerIdentifierField: fieldKeys.companyCustomerId,
    metadata: {
      includeCompanyCustomerId: true,
      listColumnFieldKeys: [fieldKeys.name, fieldKeys.email, fieldKeys.phone],
      attributeDefs: EASMO_ATTRIBUTE_FIELD_DEFS,
    },
  });

  await upsertMockUserAccount({
    userId,
    companyUserId,
    email: userEmail,
    name: "김민재",
    companyId,
    role: Role.COMPANY_ADMIN,
    canApproveCampaign: true,
  });
}

async function seedSameTenantMemberUser() {
  const m = MOCK_KEYS_MEMBER;
  await upsertMockUserAccount({
    userId: m.userId,
    companyUserId: m.companyUserId,
    email: m.userEmail,
    name: m.userName,
    companyId: m.companyId,
    role: Role.MEMBER,
    canApproveCampaign: false,
  });
  console.log("동일 테넌트 멤버 계정 upsert:", m.userEmail);
}

async function seedPartnerTenant() {
  const p = MOCK_KEYS_PARTNER;
  const { fieldKeys } = MOCK_KEYS;
  await seedCompanyTenant(p.companyId, p.companyName, {
    customerIdentifierField: fieldKeys.email,
    metadata: {
      includeCompanyCustomerId: false,
      listColumnFieldKeys: [
        fieldKeys.name,
        fieldKeys.phone,
        fieldKeys.customerGrade,
        fieldKeys.interestCategory,
      ],
      attributeDefs: PARTNER_ATTRIBUTE_FIELD_DEFS,
    },
  });
  await upsertMockUserAccount({
    userId: p.userId,
    companyUserId: p.companyUserId,
    email: p.userEmail,
    name: p.userName,
    companyId: p.companyId,
    role: Role.COMPANY_ADMIN,
    canApproveCampaign: true,
  });
  console.log("파트너 테넌트 upsert:", p.companyId, p.userEmail);
}

async function seedPartnerMemberUser() {
  const m = MOCK_KEYS_PARTNER_MEMBER;
  await upsertMockUserAccount({
    userId: m.userId,
    companyUserId: m.companyUserId,
    email: m.userEmail,
    name: m.userName,
    companyId: m.companyId,
    role: Role.MEMBER,
    canApproveCampaign: false,
  });
  console.log("파트너 멤버 계정 upsert:", m.userEmail);
}

type CustomerBulkTarget = {
  companyId: string;
  customerCount: number;
  customerEmailDomain: string;
  profile: CustomerSeedProfile;
};

/** 시드용 `Customer.id` — 숫자만, 테넌트·순번에서 추측 불가 (재현 가능) */
function seedOpaqueNumericCustomerId(companyId: string, n: number): string {
  const digest = createHash("sha256")
    .update(`easmo-customer-id:v1:${companyId}:${n}`)
    .digest();
  const mod = 900_000_000_000_000n;
  const base = 100_000_000_000_000n;
  return ((digest.readBigUInt64BE(0) % mod) + base).toString();
}

function buildCustomerCore(
  n: number,
  profile: CustomerSeedProfile,
  companyId: string,
  customerId: string,
  emailDomain: string,
): {
  id: string;
  companyId: string;
  externalId: string;
  name: string;
  email: string | null;
  phone: string | null;
} {
  const name = koreanPersonalName(n, profile === "partner" ? 400 : 0);

  if (profile === "partner") {
    const email = `shopper${padCustomerNo(n)}@${emailDomain}`;
    return {
      id: customerId,
      companyId,
      externalId: email,
      name,
      email,
      phone: formatDomesticPhone(n + 3000),
    };
  }

  const externalId = `EASM-${padCustomerNo(n)}`;
  const email = seedInclude(n, "email", 68)
    ? `contact.${padCustomerNo(n)}@demo.easmo.kr`
    : null;
  const phone = seedInclude(n, "phone", 72) ? formatDomesticPhone(n) : null;

  return {
    id: customerId,
    companyId,
    externalId,
    name,
    email,
    phone,
  };
}

async function refreshSparseCustomerAttributes(target: CustomerBulkTarget) {
  const { companyId, customerCount, profile } = target;

  const customerIds = await prisma.customer.findMany({
    where: { companyId },
    select: { id: true },
    orderBy: { id: "asc" },
  });

  if (customerIds.length === 0) {
    return;
  }

  console.log(
    `attribute 재생성(희소): 관리 키 ${ATTRIBUTE_FIELD_KEYS.length}종, 고객 ${customerIds.length}명…`,
  );

  await prisma.customerAttribute.deleteMany({
    where: { companyId, key: { in: ATTRIBUTE_FIELD_KEYS } },
  });

  const BATCH = 200;
  let attributeBuffer: SparseAttr[] = [];

  const flush = async () => {
    if (attributeBuffer.length === 0) {
      return;
    }
    await prisma.customerAttribute.createMany({
      data: attributeBuffer,
      skipDuplicates: true,
    });
    attributeBuffer = [];
  };

  for (let i = 0; i < customerIds.length; i++) {
    const customerNo = i + 1;
    const customerId = customerIds[i]!.id;
    attributeBuffer.push(
      ...buildSparseAttributesForCustomer(
        customerNo,
        customerId,
        companyId,
        profile,
      ),
    );
    if (attributeBuffer.length >= BATCH * 8) {
      await flush();
    }
  }
  await flush();

  if (customerIds.length < customerCount) {
    console.log(
      `참고: 고객 ${customerIds.length}명만 있습니다(목표 ${customerCount}).`,
    );
  }
}

async function seedCustomersBulk(target: CustomerBulkTarget, force: boolean) {
  const { companyId, customerCount, customerEmailDomain, profile } = target;

  const existing = await prisma.customer.count({ where: { companyId } });
  if (existing >= customerCount && !force) {
    console.log(
      `건너뜀: ${companyId} 고객이 이미 ${existing}건 있습니다. 재삽입 시 SEED_FORCE=1`,
    );
    await refreshSparseCustomerAttributes(target);
    return;
  }

  if (force && existing > 0) {
    console.log(`SEED_FORCE: ${companyId} 기존 고객·동의·속성 삭제 (${existing}건)…`);
    await prisma.customer.deleteMany({ where: { companyId } });
  }

  const BATCH = 100;
  const channels = [
    ConsentChannel.EMAIL,
    ConsentChannel.SMS,
    ConsentChannel.KAKAO,
  ] as const;

  for (let offset = 0; offset < customerCount; offset += BATCH) {
    const customers = [];
    const attributes: SparseAttr[] = [];
    const consents = [];

    for (let i = 0; i < BATCH && offset + i < customerCount; i++) {
      const n = offset + i + 1;
      const customerId = seedOpaqueNumericCustomerId(companyId, n);

      customers.push(
        buildCustomerCore(n, profile, companyId, customerId, customerEmailDomain),
      );

      attributes.push(
        ...buildSparseAttributesForCustomer(n, customerId, companyId, profile),
      );

      for (const channel of channels) {
        const optIn = (n + channels.indexOf(channel)) % 10 !== 0;
        consents.push({
          id: `${customerId}_cns_${channel.toLowerCase()}`,
          companyId,
          customerId,
          channel,
          status: optIn ? ConsentStatus.OPT_IN : ConsentStatus.OPT_OUT,
          agreedAt: optIn ? new Date(2025, 0, (n % 28) + 1) : null,
          source: "seed",
        });
      }
    }

    await prisma.customer.createMany({ data: customers, skipDuplicates: true });
    await prisma.customerAttribute.createMany({
      data: attributes,
      skipDuplicates: true,
    });
    await prisma.customerConsent.createMany({
      data: consents,
      skipDuplicates: true,
    });

    console.log(
      `[${companyId}] 고객 ${Math.min(offset + BATCH, customerCount)} / ${customerCount} …`,
    );
  }
}

async function main() {
  const force = process.env.SEED_FORCE === "1" || process.env.SEED_FORCE === "true";

  console.log("목업 시드 시작…", { force });

  await seedTenantAndFields();
  await seedSameTenantMemberUser();
  await seedCustomersBulk(
    {
      companyId: MOCK_KEYS.companyId,
      customerCount: MOCK_KEYS.customerCount,
      customerEmailDomain: "demo.easmo.kr",
      profile: "easmo",
    },
    force,
  );

  await seedPartnerTenant();
  await seedPartnerMemberUser();
  await seedCustomersBulk(
    {
      companyId: MOCK_KEYS_PARTNER.companyId,
      customerCount: MOCK_KEYS_PARTNER.customerCount,
      customerEmailDomain: MOCK_KEYS_PARTNER.customerEmailDomain,
      profile: "partner",
    },
    force,
  );

  console.log("완료.", {
    demo: MOCK_KEYS,
    member: MOCK_KEYS_MEMBER,
    partner: MOCK_KEYS_PARTNER,
    partnerMember: MOCK_KEYS_PARTNER_MEMBER,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());