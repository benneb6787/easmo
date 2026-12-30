declare global {
  namespace Express {
    interface Request {
      /** 세션에서 복원한 활성 회사 */
      companyId?: string;
      userId?: string;
      companyUserId?: string;
    }
  }
}

export {};