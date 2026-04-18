// src/app/api/upload/route.ts (full fixed version)
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    let filename = formData.get("filename") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file received" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    // Fallback + clean filename (prevent path traversal)
    if (!filename) {
      filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    }
    filename = path.basename(filename); // remove any ../ or folders

    const buffer = Buffer.from(await file.arrayBuffer());

    // Always save in users subfolder
    const uploadDir = path.join(process.cwd(), "public", "uploads", "users");
    await fs.mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, filename);

    await fs.writeFile(filePath, buffer);

    const publicUrl = `/uploads/users/${filename}`;

    return NextResponse.json({ url: publicUrl });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload file" },
      { status: 500 }
    );
  }
}