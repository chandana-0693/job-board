import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { saveResume } from "@/lib/upload";

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Unauthorized. Only candidates can upload resumes." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const fileUrl = await saveResume(file);

    return NextResponse.json({ success: true, url: fileUrl });
  } catch (error) {
    console.error("Profile file upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
