import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button, buttonVariants } from "@/components/ui/button";
import BatchQRCodeCard from "@/components/admin/BatchQRCodeCard";

export const dynamic = "force-dynamic";

export default async function AdminLabReportsPage() {
  const reports = await prisma.honeyBatchReport.findMany({
    orderBy: [{ testedAt: "desc" }, { createdAt: "desc" }],
  });

  async function deleteReport(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (id) {
      await prisma.honeyBatchReport.delete({ where: { id } });
      revalidatePath("/admin/lab-reports");
      revalidatePath("/lab-reports");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Honey Lab Reports</h1>
          <p className="text-muted-foreground">
            Manage batch test reports and download your constant jar-label QR code
          </p>
        </div>
        <Link
          href="/admin/lab-reports/new"
          className={buttonVariants({ variant: "default" })}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Batch Report
        </Link>
      </div>

      <BatchQRCodeCard configuredBaseUrl={process.env.NEXT_PUBLIC_APP_URL} />

      <div className="bg-background border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-muted/50 text-muted-foreground text-sm border-b">
                <th className="p-4 font-medium">Batch Number</th>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Lab Name</th>
                <th className="p-4 font-medium">Tested Date</th>
                <th className="p-4 font-medium">Result</th>
                <th className="p-4 font-medium">Visibility</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No honey batch lab reports yet. Click &ldquo;Add Batch Report&rdquo; to publish your first batch.
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-b last:border-b-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="p-4 font-semibold">{report.batchNumber}</td>
                    <td className="p-4 text-sm">{report.productName}</td>
                    <td className="p-4 text-sm text-muted-foreground">{report.labName}</td>
                    <td className="p-4 text-sm">
                      {report.testedAt.toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          report.status === "PASSED"
                            ? "bg-emerald-50 text-emerald-700"
                            : report.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-bold ${
                          report.isActive
                            ? "bg-green-50 text-green-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {report.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end items-center gap-1">
                        <a
                          href={report.reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View Lab Report"
                          className={buttonVariants({ variant: "ghost", size: "icon" })}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <Link
                          href={`/admin/lab-reports/${report.id}`}
                          className={buttonVariants({ variant: "ghost", size: "icon" })}
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <form action={deleteReport}>
                          <input type="hidden" name="id" value={report.id} />
                          <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
