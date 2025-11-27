-- CreateTable
CREATE TABLE "mock_metrics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "views" INTEGER NOT NULL,
    "likes" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accountId" TEXT NOT NULL,
    CONSTRAINT "mock_metrics_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "mock_metrics_accountId_idx" ON "mock_metrics"("accountId");

-- CreateIndex
CREATE INDEX "mock_metrics_date_idx" ON "mock_metrics"("date");

-- CreateIndex
CREATE UNIQUE INDEX "mock_metrics_accountId_date_key" ON "mock_metrics"("accountId", "date");
