"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Upload, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface LabReportFormData {
  id: string;
  batchNumber: string;
  productName: string;
  labName: string;
  testedAt: string;
  harvestDate: string | null;
  bestBeforeMonths: number;
  status: "PASSED" | "PENDING" | "FAILED";
  reportUrl: string;
  summary: string | null;
  isActive: boolean;
}

function toDateInputValue(iso: string | null | undefined) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function LabReportForm({ report }: { report?: LabReportFormData }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [reportUrl, setReportUrl] = useState(report?.reportUrl || "");

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "lab-reports");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to upload file");
      }

      const data = await res.json();
      setReportUrl(data.url);
      toast.success("Lab report file uploaded!");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Upload failed";
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsPending(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      batchNumber: formData.get("batchNumber") as string,
      productName: formData.get("productName") as string,
      labName: formData.get("labName") as string,
      testedAt: formData.get("testedAt") as string,
      harvestDate: (formData.get("harvestDate") as string) || null,
      bestBeforeMonths: Number(formData.get("bestBeforeMonths")) || 24,
      status: formData.get("status") as string,
      reportUrl: reportUrl.trim(),
      summary: (formData.get("summary") as string) || "",
      isActive: formData.get("isActive") === "true",
    };

    try {
      const endpoint = report
        ? `/api/admin/lab-reports/${report.id}`
        : "/api/admin/lab-reports";

      const res = await fetch(endpoint, {
        method: report ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save lab report");
      }

      toast.success(`Batch report ${report ? "updated" : "created"} successfully`);
      router.push("/admin/lab-reports");
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Something went wrong";
      toast.error(message);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/lab-reports"
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">
            {report ? `Edit Batch: ${report.batchNumber}` : "New Honey Batch Report"}
          </h1>
          <p className="text-muted-foreground">
            Upload the lab test certificate and batch details for QR verification
          </p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="bg-background border rounded-2xl p-6 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Batch Number <span className="text-destructive">*</span>
            </label>
            <input
              name="batchNumber"
              defaultValue={report?.batchNumber || ""}
              required
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="e.g. Batch 1 or CF-HNY-2026-01"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Honey / Product Name</label>
            <input
              name="productName"
              defaultValue={report?.productName || "Pure Raw Honey"}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="e.g. Pure Raw Forest Honey"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Testing Lab Name <span className="text-destructive">*</span>
            </label>
            <input
              name="labName"
              defaultValue={report?.labName || ""}
              required
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="e.g. SGS India / NABL Certified Lab"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Test Status</label>
            <select
              name="status"
              defaultValue={report?.status || "PASSED"}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20 bg-background"
            >
              <option value="PASSED">Passed (Lab Verified • Pure)</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Test Date <span className="text-destructive">*</span>
            </label>
            <input
              name="testedAt"
              type="date"
              defaultValue={toDateInputValue(report?.testedAt)}
              required
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Harvest / Pack Date</label>
            <input
              name="harvestDate"
              type="date"
              defaultValue={toDateInputValue(report?.harvestDate)}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Best Before (Months)</label>
            <input
              name="bestBeforeMonths"
              type="number"
              min={1}
              max={120}
              defaultValue={report?.bestBeforeMonths ?? 24}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Report File Upload / URL */}
        <div className="space-y-3">
          <label className="text-sm font-medium block">
            Lab Report File (PDF or Image) <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border bg-muted/40 hover:bg-muted cursor-pointer text-sm font-medium shrink-0">
              <Upload className="w-4 h-4" />
              {isUploading ? "Uploading..." : "Upload PDF / Image"}
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
            <input
              type="url"
              value={reportUrl}
              onChange={(e) => setReportUrl(e.target.value)}
              required
              placeholder="https://... (auto-filled after upload or paste link)"
              className="flex-1 border rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {reportUrl && (
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
            >
              <FileText className="w-3.5 h-3.5" />
              Preview uploaded report
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Test Highlights / Summary (Optional)
          </label>
          <textarea
            name="summary"
            defaultValue={report?.summary || ""}
            rows={4}
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
            placeholder="e.g. Moisture: 18.2% | HMF: 8.4 mg/kg | C4 Sugar Adulteration: Negative | Antibiotics: Not Detected"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Visibility on QR Page</label>
          <select
            name="isActive"
            defaultValue={report?.isActive === false ? "false" : "true"}
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary/20 bg-background"
          >
            <option value="true">Active (Visible on /lab-reports)</option>
            <option value="false">Hidden (Archived)</option>
          </select>
        </div>

        <div className="pt-4 border-t flex justify-end">
          <Button type="submit" disabled={isPending || isUploading} className="px-8">
            <Save className="w-4 h-4 mr-2" />
            {isPending ? "Saving..." : "Save Batch Report"}
          </Button>
        </div>
      </form>
    </div>
  );
}
