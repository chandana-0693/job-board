import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.userId },
      select: {
        id: true,
        email: true,
        role: true,
        profile: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Auth status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { fullName, title, bio, skills, companyName, companyWebsite, resumePath } = body;

    if (!fullName) {
      return NextResponse.json({ error: "Full Name is required" }, { status: 400 });
    }

    const profile = await prisma.profile.upsert({
      where: { userId: authUser.userId },
      update: {
        fullName,
        title,
        bio,
        skills,
        companyName: authUser.role === "EMPLOYER" ? companyName : null,
        companyWebsite: authUser.role === "EMPLOYER" ? companyWebsite : null,
        resumePath: authUser.role === "CANDIDATE" ? resumePath : null,
      },
      create: {
        userId: authUser.userId,
        fullName,
        title,
        bio,
        skills,
        companyName: authUser.role === "EMPLOYER" ? companyName : null,
        companyWebsite: authUser.role === "EMPLOYER" ? companyWebsite : null,
        resumePath: authUser.role === "CANDIDATE" ? resumePath : null,
      },
    });

    return NextResponse.json({ success: true, profile });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
