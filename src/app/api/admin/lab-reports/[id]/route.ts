import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["PASSED", "PENDING", "FAILED"]);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const report = await prisma.honeyBatchReport.findUnique({ where: { id } });

    if (!report) {
      return NextResponse.json({ error: "Lab report not found" }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("Failed to fetch lab report:", error);
    return NextResponse.json(
      { error: "Failed to fetch lab report" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    const duplicate = await prisma.honeyBatchReport.findFirst({
      where: {
        id: { not: id },
        batchNumber: { equals: batchNumber, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: `Batch "${batchNumber}" already exists.` },
        { status: 409 }
      );
    }

    const report = await prisma.honeyBatchReport.update({
      where: { id },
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

    return NextResponse.json(report);
  } catch (error) {
    console.error("Failed to update lab report:", error);
    return NextResponse.json(
      { error: "Failed to update lab report" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await prisma.honeyBatchReport.delete({ where: { id } });

    revalidatePath("/lab-reports");
    revalidatePath("/admin/lab-reports");

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Failed to delete lab report:", error);
    return NextResponse.json(
      { error: "Failed to delete lab report" },
      { status: 500 }
    );
  }
}
