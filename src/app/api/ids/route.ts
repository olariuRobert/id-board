import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const createIDSchema = z.object({
  listingType: z.enum(["found", "lost"]).default("found"),
  idType: z.string().trim().min(1, "ID type is required"),
  nameOnId: z.string().trim().min(1, "Name on ID is required"),
  county: z.string().trim().min(1, "County is required"),
  city: z.string().trim().min(1, "City is required"),
  dateFound: z.coerce.date(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
});

// GET - Fetch all IDs (public)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const idType = searchParams.get("idType");
    const listingTypeParam = searchParams.get("listingType");
    const listingType =
      listingTypeParam === "found" || listingTypeParam === "lost"
        ? listingTypeParam
        : undefined;

    const statusParam = searchParams.get("status");
    const status =
      statusParam === "claimed" || statusParam === "active" ? statusParam : "active";

    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const limitParam = parseInt(searchParams.get("limit") || "12", 10);
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const limit =
      Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 50) : 12;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      status,
    };

    if (query) {
      where.OR = [
        { nameOnId: { contains: query } },
        { locationFound: { contains: query } },
        { county: { contains: query } },
        { city: { contains: query } },
        { description: { contains: query } },
      ];
    }

    if (idType) {
      where.idType = idType;
    }

    if (listingType) {
      where.listingType = listingType;
    }

    const [ids, total] = await Promise.all([
      prisma.foundID.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.foundID.count({ where }),
    ]);

    return NextResponse.json({
      ids,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching IDs:", error);
    return NextResponse.json({ error: "Failed to fetch IDs" }, { status: 500 });
  }
}

// POST - Create a new ID listing (requires auth)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be signed in to post an ID listing" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = createIDSchema.parse(body);

    const foundID = await prisma.foundID.create({
      data: {
        ...data,
        locationFound: `${data.city}, ${data.county}`,
        userId: session.user.id,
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

    return NextResponse.json({ foundID }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }

    console.error("Error creating ID:", error);
    return NextResponse.json({ error: "Failed to create ID listing" }, { status: 500 });
  }
}
