import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const batch = req.nextUrl.searchParams.get("batch")?.trim();

    if (batch) {
      const report = await prisma.honeyBatchReport.findFirst({
        where: {
          isActive: true,
          batchNumber: {
            equals: batch,
            mode: "insensitive",
          },
        },
      });

      if (!report) {
        return NextResponse.json(
          { error: `No lab report found for batch "${batch}".` },
          { status: 404 }
        );
      }

      return NextResponse.json({ report });
    }

    const reports = await prisma.honeyBatchReport.findMany({
      where: { isActive: true },
      orderBy: [{ testedAt: "desc" }, { createdAt: "desc" }],
      take: 5,
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Failed to fetch lab reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch lab reports" },
      { status: 500 }
    );
  }
}
