import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "EMPLOYER") {
      return NextResponse.json(
        { error: "Unauthorized. Only employers can update application status." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body; // "PENDING" | "SHORTLISTED" | "REJECTED" | "INTERVIEWING" | "OFFERED"

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    // Fetch application details to verify ownership and get emails
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: true,
        candidate: {
          select: {
            email: true,
            profile: { select: { fullName: true } },
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Verify this employer owns the job
    if (application.job.employerId !== authUser.userId) {
      return NextResponse.json(
        { error: "Unauthorized. You do not own this job opening." },
        { status: 403 }
      );
    }

    // Update application status
    const updatedApplication = await prisma.application.update({
      where: { id },
      data: { status },
    });

    // Send status update notification email to candidate
    const candidateName = application.candidate.profile?.fullName || "Candidate";
    const jobTitle = application.job.title;
    const company = application.job.companyName;

    let emailSubject = `Application Update: ${jobTitle} at ${company}`;
    let emailBody = "";

    if (status === "SHORTLISTED") {
      emailBody = `Hi ${candidateName},\n\nGreat news! Your application for the position of ${jobTitle} at ${company} has been shortlisted by the hiring team.\n\nThey will reach out to you shortly with next steps.\n\nBest regards,\nJob Board Team`;
    } else if (status === "REJECTED") {
      emailBody = `Hi ${candidateName},\n\nThank you for applying to the ${jobTitle} position at ${company}. After reviewing your application, we regret to inform you that we will not be moving forward at this time.\n\nWe appreciate your interest and wish you the best in your search.\n\nBest regards,\nJob Board Team`;
    } else if (status === "INTERVIEWING") {
      emailBody = `Hi ${candidateName},\n\nWe would like to invite you for an interview for the ${jobTitle} position at ${company}.\n\nPlease check your inbox or dashboard details, as the employer will contact you directly to schedule a convenient time.\n\nBest regards,\nJob Board Team`;
    } else if (status === "OFFERED") {
      emailBody = `Hi ${candidateName},\n\nCongratulations! We are thrilled to offer you the position of ${jobTitle} at ${company}.\n\nThe hiring manager will contact you with the offer details and onboarding package shortly.\n\nBest regards,\nJob Board Team`;
    } else {
      emailBody = `Hi ${candidateName},\n\nYour application status for the position of ${jobTitle} at ${company} has been updated to: ${status}.\n\nBest regards,\nJob Board Team`;
    }

    await sendEmail({
      to: application.candidate.email,
      subject: emailSubject,
      body: emailBody,
    });

    return NextResponse.json({ success: true, application: updatedApplication });
  } catch (error) {
    console.error("Update application status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
