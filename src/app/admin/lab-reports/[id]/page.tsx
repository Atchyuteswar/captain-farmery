import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import LabReportForm from "../LabReportForm";

export default async function EditLabReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await prisma.honeyBatchReport.findUnique({
    where: { id },
  });

  if (!report) {
    notFound();
  }

  return (
    <LabReportForm
      report={{
        id: report.id,
        batchNumber: report.batchNumber,
        productName: report.productName,
        labName: report.labName,
        testedAt: report.testedAt.toISOString(),
        harvestDate: report.harvestDate ? report.harvestDate.toISOString() : null,
        bestBeforeMonths: report.bestBeforeMonths,
        status: report.status,
        reportUrl: report.reportUrl,
        summary: report.summary,
        isActive: report.isActive,
      }}
    />
  );
}
