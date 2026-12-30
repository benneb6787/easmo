# ERD

- 문서 ID: `DOC-ERD`
- 버전: 0.3
- 관련: [domain-model.md](./domain-model.md), [database-schema.md](./database-schema.md)

## MVP ERD

```mermaid
erDiagram
  Company ||--o{ CompanyUser : has
  User ||--o{ CompanyUser : belongs
  Company ||--|| CompanyPolicy : has
  Company ||--o{ CompanyCustomerField : defines
  Company ||--o{ CompanyListColumn : lists
  Company ||--o{ Customer : owns
  Customer ||--o{ CustomerAttribute : has
  Customer ||--o{ CustomerConsent : has
  Company ||--o{ Segment : owns
  Segment ||--o{ CustomerGroup : materializes
  Company ||--o{ CustomerGroup : owns
  CustomerGroup ||--o{ CustomerGroupMember : contains
  Customer ||--o{ CustomerGroupMember : in
  Company ||--o{ Campaign : owns
  CustomerGroup ||--o{ Campaign : targets
  Campaign ||--o{ CampaignAudience : snapshots
  Campaign ||--o{ CampaignEvent : emits
  Campaign ||--o| CampaignApproval : current
  Campaign ||--o{ CampaignApprovalHistory : logs
  Company ||--o{ CustomerImportJob : runs
  CustomerImportJob ||--o{ CustomerImportRow : rows
  Company ||--o{ AuditLog : audited
```

물리 스키마·컬럼: [database-schema.md](./database-schema.md).