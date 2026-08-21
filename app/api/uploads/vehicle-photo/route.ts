import { NextResponse } from "next/server";
import path from "node:path";
import { PhotoType } from "@prisma/client";
import { requireMembership } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { savePrivateFile } from "@/lib/storage";
import { logActivity } from "@/lib/activity";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const membership = await requireMembership();
    const formData = await request.formData();
    const vehicleId = String(formData.get("vehicleId") || "");
    const file = formData.get("file");
    const type = String(formData.get("type") || "OTHER") as PhotoType;
    const taskId = (formData.get("taskId") as string) || undefined;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Geen bestand geüpload." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Bestandstype niet toegestaan." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Bestand is te groot." }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.findFirst({
      where: { id: vehicleId, organizationId: membership.organizationId },
    });
    if (!vehicle) {
      return NextResponse.json({ error: "Je hebt geen toegang tot dit voertuig." }, { status: 403 });
    }

    const extension = (path.extname(file.name).replace(".", "") || "jpg").toLowerCase();
    const bytes = Buffer.from(await file.arrayBuffer());
    const storageKey = await savePrivateFile({ bytes, extension });

    const photo = await prisma.vehiclePhoto.create({
      data: {
        organizationId: membership.organizationId,
        vehicleId,
        taskId,
        type,
        storageKey,
        originalFilename: file.name,
        mimeType: file.type,
        size: file.size,
        uploadedById: membership.userId,
      },
    });

    await logActivity({
      organizationId: membership.organizationId,
      actorId: membership.userId,
      vehicleId,
      taskId,
      type: "PHOTO_UPLOADED",
      message: "Foto toegevoegd",
    });

    return NextResponse.json({ id: photo.id });
  } catch {
    return NextResponse.json({ error: "Upload mislukt. Probeer het opnieuw." }, { status: 500 });
  }
}
