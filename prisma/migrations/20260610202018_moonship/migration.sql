-- CreateTable
CREATE TABLE "MsUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "plan" TEXT NOT NULL DEFAULT 'free',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MsUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MsProject" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL DEFAULT 'tpe',
    "budgetCap" DOUBLE PRECISION NOT NULL DEFAULT 40,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MsProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MsService" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'stopped',
    "costPerHour" DOUBLE PRECISION NOT NULL,
    "accruedCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "projectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MsService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MsDeployment" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'building',
    "log" TEXT NOT NULL DEFAULT '',
    "serviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MsDeployment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MsUser_email_key" ON "MsUser"("email");

-- CreateIndex
CREATE INDEX "MsProject_ownerId_idx" ON "MsProject"("ownerId");

-- CreateIndex
CREATE INDEX "MsService_projectId_idx" ON "MsService"("projectId");

-- CreateIndex
CREATE INDEX "MsDeployment_serviceId_idx" ON "MsDeployment"("serviceId");

-- AddForeignKey
ALTER TABLE "MsProject" ADD CONSTRAINT "MsProject_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "MsUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MsService" ADD CONSTRAINT "MsService_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "MsProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MsDeployment" ADD CONSTRAINT "MsDeployment_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "MsService"("id") ON DELETE CASCADE ON UPDATE CASCADE;
