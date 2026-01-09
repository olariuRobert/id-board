import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createIDSchema = z.object({
  idType: z.string().min(1, "ID type is required"),
  nameOnId: z.string().min(1, "Name on ID is required"),
  locationFound: z.string().min(1, "Location is required"),
  dateFound: z.string().min(1, "Date found is required"),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
});

// GET - Fetch all IDs (public)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const idType = searchParams.get("idType");
    const status = searchParams.get("status") || "active";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      status,
    };

    if (query) {
      where.OR = [
        { nameOnId: { contains: query } },
        { locationFound: { contains: query } },
        { description: { contains: query } },
      ];
    }

    if (idType) {
      where.idType = idType;
    }

    const [ids, total] = await Promise.all([
      prisma.foundID.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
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
    return NextResponse.json(
      { error: "Failed to fetch IDs" },
      { status: 500 }
    );
  }
}

// POST - Create a new found ID (requires auth)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be signed in to post a found ID" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = createIDSchema.parse(body);

    const foundID = await prisma.foundID.create({
      data: {
        ...data,
        dateFound: new Date(data.dateFound),
        userId: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({ foundID }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const zodError = error as z.ZodError;
      return NextResponse.json(
        { error: zodError.issues[0].message },
        { status: 400 }
      );
    }

    console.error("Error creating ID:", error);
    return NextResponse.json(
      { error: "Failed to create found ID" },
      { status: 500 }
    );
  }
}
