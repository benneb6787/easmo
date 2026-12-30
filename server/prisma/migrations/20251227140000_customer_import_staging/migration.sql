-- CreateEnum
CREATE TYPE "ImportFileKind" AS ENUM ('CSV', 'XLSX');

-- AlterTable
ALTER TABLE "CustomerImportJob" ADD COLUMN     "storedFileName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "originalFileName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "fileKind" "ImportFileKind" NOT NULL DEFAULT 'CSV',
ADD COLUMN     "csvDelimiter" TEXT NOT NULL DEFAULT ',',
ADD COLUMN     "dataRowCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "CustomerImportJob" ALTER COLUMN "storedFileName" DROP DEFAULT;
ALTER TABLE "CustomerImportJob" ALTER COLUMN "originalFileName" DROP DEFAULT;
ALTER TABLE "CustomerImportJob" ALTER COLUMN "fileKind" DROP DEFAULT;
ALTER TABLE "CustomerImportJob" ALTER COLUMN "expiresAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "CustomerImportColumn" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "columnIndex" INTEGER NOT NULL,
    "header" TEXT NOT NULL,

    CONSTRAINT "CustomerImportColumn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerImportStagingRow" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "rowNumber" INTEGER NOT NULL,
    "values" JSONB NOT NULL,

    CONSTRAINT "CustomerImportStagingRow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CustomerImportJob_expiresAt_idx" ON "CustomerImportJob"("expiresAt");

-- CreateIndex
CREATE INDEX "CustomerImportColumn_jobId_idx" ON "CustomerImportColumn"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "CustomerImportColumn_jobId_columnIndex_key" ON "CustomerImportColumn"("jobId", "columnIndex");

-- CreateIndex
CREATE INDEX "CustomerImportStagingRow_jobId_idx" ON "CustomerImportStagingRow"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "CustomerImportStagingRow_jobId_rowNumber_key" ON "CustomerImportStagingRow"("jobId", "rowNumber");

-- AddForeignKey
ALTER TABLE "CustomerImportColumn" ADD CONSTRAINT "CustomerImportColumn_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "CustomerImportJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerImportStagingRow" ADD CONSTRAINT "CustomerImportStagingRow_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "CustomerImportJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;