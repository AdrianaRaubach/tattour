-- CreateEnum
CREATE TYPE "IdentityAttemptStatus" AS ENUM ('APPROVED', 'NO_RECORD', 'CPF_NOT_REGULAR', 'DATA_MISMATCH', 'FACE_MISMATCH', 'NO_FACE', 'LIVENESS_FAILED', 'CPF_IN_USE');

-- CreateEnum
CREATE TYPE "IdentityChallengeAction" AS ENUM ('TURN_HEAD', 'SMILE');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "identityVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "identityVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "verifiedCpf" TEXT;

-- CreateTable
CREATE TABLE "IdentityVerificationAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "IdentityAttemptStatus" NOT NULL,
    "similarity" DOUBLE PRECISION,
    "action" "IdentityChallengeAction",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdentityVerificationAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdentityChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" "IdentityChallengeAction" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdentityChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_verifiedCpf_key" ON "User"("verifiedCpf");

-- CreateIndex
CREATE INDEX "IdentityVerificationAttempt_userId_createdAt_idx" ON "IdentityVerificationAttempt"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "IdentityChallenge_userId_createdAt_idx" ON "IdentityChallenge"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "IdentityVerificationAttempt" ADD CONSTRAINT "IdentityVerificationAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdentityChallenge" ADD CONSTRAINT "IdentityChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
