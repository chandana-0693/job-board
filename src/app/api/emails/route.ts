import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const emails = await prisma.emailLog.findMany({
      orderBy: { sentAt: "desc" },
    });
    return NextResponse.json({ emails });
  } catch (error) {
    console.error("Fetch email logs error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
