import { prisma } from "@/lib/prisma";
import BatchReportExplorer, {
  PublicBatchReport,
} from "@/components/lab-reports/BatchReportExplorer";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Honey Batch Lab Test Reports | Captain Farmery",
  description:
    "Verify your Captain Farmery honey jar batch number and view independent lab purity test reports.",
};

export default async function LabReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ batch?: string }>;
}) {
  const { batch } = await searchParams;

  const rows = await prisma.honeyBatchReport.findMany({
    where: { isActive: true },
    orderBy: [{ testedAt: "desc" }, { createdAt: "desc" }],
    take: 5,
  });

  const initialReports: PublicBatchReport[] = rows.map((r) => ({
    id: r.id,
    batchNumber: r.batchNumber,
    productName: r.productName,
    labName: r.labName,
    testedAt: r.testedAt.toISOString(),
    harvestDate: r.harvestDate ? r.harvestDate.toISOString() : null,
    bestBeforeMonths: r.bestBeforeMonths,
    status: r.status,
    reportUrl: r.reportUrl,
    summary: r.summary,
  }));

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-12 space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          100% Pure &amp; Batch-Tested Honey • Best Before 24 Months
        </div>
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
          Honey Batch Lab Test Reports
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Every jar of Captain Farmery honey is independently lab-tested for purity. Match the batch number printed on your label to inspect its official test report.
        </p>
      </div>

      <BatchReportExplorer
        initialReports={initialReports}
        initialBatchQuery={batch || ""}
      />
    </div>
  );
}
