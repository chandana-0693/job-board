import { prisma } from "./db";

interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
}

export async function sendEmail({ to, subject, body }: SendEmailParams) {
  // Log to console for dev observability
  console.log(`========================================`);
  console.log(`[SIMULATED EMAIL]`);
  console.log(`To:      ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:`);
  console.log(body);
  console.log(`========================================`);

  // Persist to DB so it can be rendered in a simulation dashboard outbox
  try {
    await prisma.emailLog.create({
      data: {
        to,
        subject,
        body,
      },
    });
  } catch (error) {
    console.error("Failed to write email log to database:", error);
  }
}
