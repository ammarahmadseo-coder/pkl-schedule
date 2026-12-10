-- CreateTable
CREATE TABLE "AllTimeLeader" (
    "id" SERIAL NOT NULL,
    "category" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "officialPlayerId" INTEGER NOT NULL,
    "playerName" TEXT NOT NULL,
    "playerId" INTEGER,
    "teamName" TEXT NOT NULL,
    "matches" INTEGER,
    "value" DOUBLE PRECISION NOT NULL,
    "asOf" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,

    CONSTRAINT "AllTimeLeader_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AllTimeLeader_category_idx" ON "AllTimeLeader"("category");

-- CreateIndex
CREATE UNIQUE INDEX "AllTimeLeader_category_rank_key" ON "AllTimeLeader"("category", "rank");

-- AddForeignKey
ALTER TABLE "AllTimeLeader" ADD CONSTRAINT "AllTimeLeader_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AllTimeLeader" ADD CONSTRAINT "AllTimeLeader_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
