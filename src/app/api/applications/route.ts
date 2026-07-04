import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { saveResume } from "@/lib/upload";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Unauthorized. Only candidates can apply for jobs." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const jobId = formData.get("jobId") as string;
    const coverLetter = formData.get("coverLetter") as string;
    const resumeFile = formData.get("resume") as File | null;

    if (!jobId || !coverLetter) {
      return NextResponse.json(
        { error: "Missing required fields (jobId, coverLetter)" },
        { status: 400 }
      );
    }

    // Get the job to make sure it exists and to fetch the employer details
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        employer: {
          select: { email: true }
        }
      }
    });

    if (!job) {
      return NextResponse.json({ error: "Job opening not found" }, { status: 404 });
    }

    // Check if candidate already applied to this job
    const existingApplication = await prisma.application.findFirst({
      where: {
        jobId,
        candidateId: authUser.userId,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "You have already applied to this job listing" },
        { status: 400 }
      );
    }

    // Handle resume path: either uploaded file or default profile resume
    let resumePath = "";
    if (resumeFile && resumeFile.size > 0) {
      resumePath = await saveResume(resumeFile);
    } else {
      // Fetch default candidate profile resume
      const profile = await prisma.profile.findUnique({
        where: { userId: authUser.userId },
      });
      if (profile && profile.resumePath) {
        resumePath = profile.resumePath;
      } else {
        return NextResponse.json(
          { error: "Please upload a resume or set a default resume in your profile." },
          { status: 400 }
        );
      }
    }

    // Fetch candidate details for email notifications
    const candidateProfile = await prisma.profile.findUnique({
      where: { userId: authUser.userId }
    });
    const candidateName = candidateProfile?.fullName || authUser.email;

    // Create the application
    const application = await prisma.application.create({
      data: {
        jobId,
        candidateId: authUser.userId,
        coverLetter,
        resumePath,
      },
    });

    // 1. Send confirmation email to candidate
    await sendEmail({
      to: authUser.email,
      subject: `Application Submitted: ${job.title} at ${job.companyName}`,
      body: `Hi ${candidateName},\n\nYour application for ${job.title} at ${job.companyName} has been successfully received.\n\nCover Letter Preview:\n"${coverLetter.substring(0, 150)}..."\n\nWe will update you as soon as the employer reviews your application.\n\nBest regards,\nJob Board Team`,
    });

    // 2. Send notification email to employer
    await sendEmail({
      to: job.employer.email,
      subject: `New Applicant for ${job.title}: ${candidateName}`,
      body: `Hi Employer,\n\n${candidateName} has applied for your job opening: ${job.title}.\n\nCover Letter:\n"${coverLetter}"\n\nYou can review their resume and update their status in your Employer Dashboard.\n\nBest regards,\nJob Board Team`,
    });

    return NextResponse.json({ success: true, application });
  } catch (error: any) {
    console.error("Apply job error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (authUser.role === "CANDIDATE") {
      const applications = await prisma.application.findMany({
        where: { candidateId: authUser.userId },
        include: {
          job: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ applications });
    } else {
      // Employer: fetch applications for jobs posted by this employer
      const applications = await prisma.application.findMany({
        where: {
          job: {
            employerId: authUser.userId,
          },
        },
        include: {
          job: true,
          candidate: {
            select: {
              email: true,
              profile: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ applications });
    }
  } catch (error) {
    console.error("Fetch applications error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
