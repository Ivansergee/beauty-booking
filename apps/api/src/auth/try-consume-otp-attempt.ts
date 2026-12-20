import type { PrismaClient } from '../generated/prisma/client.js';

export async function tryConsumeOtpAttempt(
  prisma: PrismaClient,
  phoneNumber: string,
): Promise<boolean> {
  const affectedRows = await prisma.$executeRaw`
    INSERT INTO "phone_otp_rate_limit" AS r ("phoneNumber", "attempts")
    VALUES (${phoneNumber}, ARRAY[statement_timestamp()])
    ON CONFLICT ("phoneNumber") DO UPDATE
    SET "attempts" = EXCLUDED."attempts" || r."attempts"[1:4]
    WHERE
      r."attempts"[1] <= EXCLUDED."attempts"[1] - INTERVAL '60 seconds'
      AND (
        cardinality(r."attempts") < 5
        OR r."attempts"[5] <= EXCLUDED."attempts"[1] - INTERVAL '1 hour'
      )
  `;

  return affectedRows === 1;
}
