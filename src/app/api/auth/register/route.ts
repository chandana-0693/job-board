import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setAuthCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, role, fullName, companyName, companyWebsite } = await req.json();

    if (!email || !password || !role || !fullName) {
      return NextResponse.json(
        { error: "Missing required fields (email, password, role, fullName)" },
        { status: 400 }
      );
    }

    if (role !== "EMPLOYER" && role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Role must be either EMPLOYER or CANDIDATE" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        profile: {
          create: {
            fullName,
            companyName: role === "EMPLOYER" ? companyName || "" : null,
            companyWebsite: role === "EMPLOYER" ? companyWebsite || "" : null,
          },
        },
      },
    });

    // Auto-login after registration
    const payload = { userId: user.id, email: user.email, role: user.role };
    await setAuthCookie(payload);

    return NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error: any) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
