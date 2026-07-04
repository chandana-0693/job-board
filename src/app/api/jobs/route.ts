import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const location = searchParams.get("location") || "";
    const jobType = searchParams.get("jobType") || "";
    const experienceLevel = searchParams.get("experienceLevel") || "";

    // Build the query filters dynamically
    const where: any = {};

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { companyName: { contains: q } },
      ];
    }

    if (location) {
      where.location = { contains: location };
    }

    if (jobType && jobType !== "ALL") {
      where.jobType = jobType;
    }

    if (experienceLevel && experienceLevel !== "ALL") {
      where.experienceLevel = experienceLevel;
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Fetch jobs error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "EMPLOYER") {
      return NextResponse.json(
        { error: "Unauthorized. Only employers can post jobs." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { title, description, requirements, benefits, location, salaryRange, jobType, experienceLevel, companyName } = body;

    if (!title || !description || !requirements || !location || !salaryRange || !jobType || !experienceLevel || !companyName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const job = await prisma.job.create({
      data: {
        title,
        description,
        requirements,
        benefits,
        location,
        salaryRange,
        jobType,
        experienceLevel,
        companyName,
        employerId: authUser.userId,
      },
    });

    return NextResponse.json({ success: true, job });
  } catch (error) {
    console.error("Create job error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
