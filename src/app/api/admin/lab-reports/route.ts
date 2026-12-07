import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["PASSED", "PENDING", "FAILED"]);

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const reports = await prisma.honeyBatchReport.findMany({
      orderBy: [{ testedAt: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Failed to list lab reports:", error);
    return NextResponse.json(
      { error: "Failed to list lab reports" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const batchNumber = typeof body.batchNumber === "string" ? body.batchNumber.trim() : "";
    const productName = typeof body.productName === "string" && body.productName.trim()
      ? body.productName.trim()
      : "Pure Raw Honey";
    const labName = typeof body.labName === "string" ? body.labName.trim() : "";
    const reportUrl = typeof body.reportUrl === "string" ? body.reportUrl.trim() : "";
    const testedAtRaw = body.testedAt;
    const harvestDateRaw = body.harvestDate;
    const bestBeforeMonths = Number.isFinite(Number(body.bestBeforeMonths))
      ? Math.max(1, Math.min(120, Math.round(Number(body.bestBeforeMonths))))
      : 24;
    const status = VALID_STATUSES.has(body.status) ? body.status : "PASSED";
    const summary = typeof body.summary === "string" && body.summary.trim()
      ? body.summary.trim()
      : null;
    const isActive = body.isActive !== false;

    if (!batchNumber || !labName || !testedAtRaw || !reportUrl) {
      return NextResponse.json(
        { error: "Batch number, lab name, test date, and report file/URL are required." },
        { status: 400 }
      );
    }

    const testedAt = new Date(testedAtRaw);
    if (Number.isNaN(testedAt.getTime())) {
      return NextResponse.json({ error: "Invalid test date." }, { status: 400 });
    }

    let harvestDate: Date | null = null;
    if (harvestDateRaw) {
      const parsed = new Date(harvestDateRaw);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json({ error: "Invalid harvest/packaging date." }, { status: 400 });
      }
      harvestDate = parsed;
    }

    const existing = await prisma.honeyBatchReport.findFirst({
      where: { batchNumber: { equals: batchNumber, mode: "insensitive" } },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Batch "${batchNumber}" already exists.` },
        { status: 409 }
      );
    }

    const report = await prisma.honeyBatchReport.create({
      data: {
        batchNumber,
        productName,
        labName,
        testedAt,
        harvestDate,
        bestBeforeMonths,
        status,
        reportUrl,
        summary,
        isActive,
      },
    });

    revalidatePath("/lab-reports");
    revalidatePath("/admin/lab-reports");

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Failed to create lab report:", error);
    return NextResponse.json(
      { error: "Failed to create lab report" },
      { status: 500 }
    );
  }
}
