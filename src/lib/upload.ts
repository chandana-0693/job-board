import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function saveResume(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  
  // Ensure the uploads folder exists
  await mkdir(uploadDir, { recursive: true });

  // Make filename unique
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
  const filename = `${uniqueSuffix}-${sanitizedFilename}`;
  const filepath = path.join(uploadDir, filename);

  await writeFile(filepath, buffer);
  return `/uploads/${filename}`;
}
