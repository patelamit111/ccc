-- AlterTable
ALTER TABLE "CreditCard" ADD COLUMN "bonusMinSpend" REAL;
ALTER TABLE "CreditCard" ADD COLUMN "bonusTimeframe" INTEGER;
ALTER TABLE "CreditCard" ADD COLUMN "cardImageUrl" TEXT;
ALTER TABLE "CreditCard" ADD COLUMN "cardNetwork" TEXT;
ALTER TABLE "CreditCard" ADD COLUMN "recommendedCreditScore" TEXT;
ALTER TABLE "CreditCard" ADD COLUMN "signupBonus" TEXT;

-- CreateTable
CREATE TABLE "UserBenefit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userCardId" INTEGER NOT NULL,
    "subcategoryId" INTEGER NOT NULL,
    "isActivated" BOOLEAN NOT NULL DEFAULT false,
    "lastUsedDate" DATETIME,
    "expirationDate" DATETIME,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "maxUsage" INTEGER,
    "valueUsed" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserBenefit_userCardId_fkey" FOREIGN KEY ("userCardId") REFERENCES "UserCard" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserBenefit_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_UserCard" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "cardId" INTEGER NOT NULL,
    "acquiredDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cardOpenDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "annualFeeDate" DATETIME,
    "signupBonusDeadline" DATETIME,
    "signupBonusCompleted" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserCard_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "CreditCard" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_UserCard" ("acquiredDate", "cardId", "createdAt", "id", "isActive", "updatedAt", "userId") SELECT "acquiredDate", "cardId", "createdAt", "id", "isActive", "updatedAt", "userId" FROM "UserCard";
DROP TABLE "UserCard";
ALTER TABLE "new_UserCard" RENAME TO "UserCard";
CREATE UNIQUE INDEX "UserCard_userId_cardId_key" ON "UserCard"("userId", "cardId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "UserBenefit_userCardId_subcategoryId_key" ON "UserBenefit"("userCardId", "subcategoryId");
