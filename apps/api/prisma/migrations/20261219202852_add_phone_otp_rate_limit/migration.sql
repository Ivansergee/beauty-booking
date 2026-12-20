-- CreateTable
CREATE TABLE "phone_otp_rate_limit"
(
    "phoneNumber" TEXT NOT NULL,
    "attempts"    TIMESTAMPTZ(3)[] NOT NULL,

    CONSTRAINT "phone_otp_rate_limit_pkey" PRIMARY KEY ("phoneNumber")
);