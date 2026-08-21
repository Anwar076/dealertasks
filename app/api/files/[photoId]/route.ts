import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { readPrivateFile } from "@/lib/storage";

export async function GET(_request: Request, { params }: { params: Promise<{ photoId: string }> }) {
  try {
    const membership = await requireMembership();
    const { photoId } = await params;
    const photo = await prisma.vehiclePhoto.findFirst({
      where: { id: photoId, organizationId: membership.organizationId },
    });
    if (!photo) {
      return NextResponse.json({ error: "Bestand niet gevonden." }, { status: 404 });
    }
    const file = await readPrivateFile(photo.storageKey);
    return new NextResponse(file, {
      headers: {
        "Content-Type": photo.mimeType,
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Bestand kon niet worden geladen." }, { status: 500 });
  }
}
