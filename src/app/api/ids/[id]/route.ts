import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const updateIDSchema = z.object({
  listingType: z.enum(["found", "lost"]).optional(),
  idType: z.string().trim().min(1).optional(),
  nameOnId: z.string().trim().min(1).optional(),
  county: z.string().trim().min(1).optional(),
  city: z.string().trim().min(1).optional(),
  dateFound: z.coerce.date().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  status: z.enum(["active", "claimed"]).optional(),
});

// GET - Fetch a single ID (public)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const foundID = await prisma.foundID.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!foundID) {
      return NextResponse.json({ error: "ID not found" }, { status: 404 });
    }

    return NextResponse.json({ foundID });
  } catch (error) {
    console.error("Error fetching ID:", error);
    return NextResponse.json({ error: "Failed to fetch ID" }, { status: 500 });
  }
}

// PATCH - Update an ID (requires auth + ownership)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be signed in" }, { status: 401 });
    }

    const existingID = await prisma.foundID.findUnique({
      where: { id },
    });

    if (!existingID) {
      return NextResponse.json({ error: "ID not found" }, { status: 404 });
    }

    if (existingID.userId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only edit your own listings" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const data = updateIDSchema.parse(body);

    const city = data.city ?? existingID.city;
    const county = data.county ?? existingID.county;

    const updatedID = await prisma.foundID.update({
      where: { id },
      data: {
        ...data,
        city,
        county,
        locationFound: `${city}, ${county}`,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({ foundID: updatedID });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }

    console.error("Error updating ID:", error);
    return NextResponse.json({ error: "Failed to update ID" }, { status: 500 });
  }
}

// DELETE - Delete an ID (requires auth + ownership)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be signed in" }, { status: 401 });
    }

    const existingID = await prisma.foundID.findUnique({
      where: { id },
    });

    if (!existingID) {
      return NextResponse.json({ error: "ID not found" }, { status: 404 });
    }

    if (existingID.userId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only delete your own listings" },
        { status: 403 }
      );
    }

    await prisma.foundID.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting ID:", error);
    return NextResponse.json({ error: "Failed to delete ID" }, { status: 500 });
  }
}
