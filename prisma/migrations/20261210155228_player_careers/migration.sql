-- AlterTable
ALTER TABLE "Player" ADD COLUMN     "careerBestMatch" INTEGER,
ADD COLUMN     "careerHigh5s" INTEGER,
ADD COLUMN     "careerMatches" INTEGER,
ADD COLUMN     "careerPoints" INTEGER,
ADD COLUMN     "careerRaidPoints" INTEGER,
ADD COLUMN     "careerSuper10s" INTEGER,
ADD COLUMN     "careerTacklePoints" INTEGER,
ADD COLUMN     "position" TEXT,
ADD COLUMN     "profileAsOf" TEXT,
ADD COLUMN     "profileSourceUrl" TEXT;

-- CreateTable
CREATE TABLE "PlayerSeasonStat" (
    "id" SERIAL NOT NULL,
    "playerId" INTEGER NOT NULL,
    "seasonId" INTEGER NOT NULL,
    "teams" TEXT NOT NULL,
    "matches" INTEGER NOT NULL,
    "totalPoints" INTEGER NOT NULL,
    "raidPoints" INTEGER NOT NULL,
    "tacklePoints" INTEGER NOT NULL,
    "raids" INTEGER,
    "successfulRaids" INTEGER,
    "emptyRaids" INTEGER,
    "raidSuccessPct" DOUBLE PRECISION,
    "superRaids" INTEGER,
    "super10s" INTEGER,
    "raidBonusPoints" INTEGER,
    "tackles" INTEGER,
    "successfulTackles" INTEGER,
    "tackleSuccessPct" DOUBLE PRECISION,
    "superTackles" INTEGER,
    "high5s" INTEGER,
    "bestMatchPoints" INTEGER,

    CONSTRAINT "PlayerSeasonStat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlayerSeasonStat_seasonId_idx" ON "PlayerSeasonStat"("seasonId");

-- CreateIndex
CREATE UNIQUE INDEX "PlayerSeasonStat_playerId_seasonId_key" ON "PlayerSeasonStat"("playerId", "seasonId");

-- AddForeignKey
ALTER TABLE "PlayerSeasonStat" ADD CONSTRAINT "PlayerSeasonStat_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerSeasonStat" ADD CONSTRAINT "PlayerSeasonStat_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "Season"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
