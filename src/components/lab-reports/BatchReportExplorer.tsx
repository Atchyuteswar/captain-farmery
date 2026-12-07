"use client";

import { useState, useEffect } from "react";
import {
  Search,
  ShieldCheck,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  ExternalLink,
  Calendar,
  FlaskConical,
  CheckCircle2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PublicBatchReport {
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
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatBestBefore(harvestDate: string | null, months: number) {
  if (!harvestDate) return `${months} months from packaging`;
  const d = new Date(harvestDate);
  d.setMonth(d.getMonth() + months);
  const until = d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  return `${months} months (Best before ${until})`;
}

function StatusBadge({ status }: { status: PublicBatchReport["status"] }) {
  if (status === "PASSED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
        <ShieldCheck className="w-3.5 h-3.5" />
        Lab Verified • Pure
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800">
        <Clock className="w-3.5 h-3.5" />
        Testing Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800">
      <AlertTriangle className="w-3.5 h-3.5" />
      Did Not Pass
    </span>
  );
}

function ReportCard({
  report,
  highlighted = false,
}: {
  report: PublicBatchReport;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`bg-card border rounded-2xl p-6 transition-all ${
        highlighted
          ? "border-primary ring-2 ring-primary/20 shadow-card"
          : "hover:border-primary/40 shadow-subtle"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {highlighted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary text-primary-foreground">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Batch
              </span>
            )}
            <StatusBadge status={report.status} />
          </div>

          <h3 className="font-serif text-2xl font-bold text-foreground pt-1">
            Batch: {report.batchNumber}
          </h3>
          <p className="text-sm font-medium text-primary">{report.productName}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={report.reportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <FileText className="w-4 h-4" />
            View Report
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={report.reportUrl}
            download
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border bg-background hover:bg-muted text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Download
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 pt-5 border-t text-sm">
        <div className="flex items-start gap-2.5">
          <FlaskConical className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Tested By</p>
            <p className="font-medium text-foreground">{report.labName}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Test Date</p>
            <p className="font-medium text-foreground">{formatDate(report.testedAt)}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Shelf Life</p>
            <p className="font-medium text-foreground">
              {formatBestBefore(report.harvestDate, report.bestBeforeMonths)}
            </p>
          </div>
        </div>
      </div>

      {report.summary && (
        <div className="mt-4 p-4 rounded-xl bg-muted/50 text-sm text-foreground/85 whitespace-pre-line">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Test Highlights
          </p>
          {report.summary}
        </div>
      )}
    </div>
  );
}

export default function BatchReportExplorer({
  initialReports,
  initialBatchQuery = "",
}: {
  initialReports: PublicBatchReport[];
  initialBatchQuery?: string;
}) {
  const [query, setQuery] = useState(initialBatchQuery);
  const [searching, setSearching] = useState(false);
  const [verifiedReport, setVerifiedReport] = useState<PublicBatchReport | null>(null);
  const [notFoundMessage, setNotFoundMessage] = useState<string | null>(null);

  const verifyBatch = async (batchCode: string) => {
    const trimmed = batchCode.trim();
    if (!trimmed) {
      setVerifiedReport(null);
      setNotFoundMessage(null);
      return;
    }

    setSearching(true);
    setNotFoundMessage(null);
    try {
      const res = await fetch(
        `/api/lab-reports?batch=${encodeURIComponent(trimmed)}`
      );
      if (res.ok) {
        const data = await res.json();
        setVerifiedReport(data.report);
      } else {
        setVerifiedReport(null);
        setNotFoundMessage(
          `No active lab report found for batch "${trimmed}". Please double-check the batch number printed on your honey jar label.`
        );
      }
    } catch {
      setNotFoundMessage("Unable to verify batch right now. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (initialBatchQuery.trim()) {
      verifyBatch(initialBatchQuery);
    }
  }, [initialBatchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyBatch(query);
  };

  const clearSearch = () => {
    setQuery("");
    setVerifiedReport(null);
    setNotFoundMessage(null);
  };

  return (
    <div className="space-y-12">
      {/* Batch Verification Search Box */}
      <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-subtle">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="font-serif text-2xl font-bold">
            Verify Your Jar&apos;s Batch Number
          </h2>
          <p className="text-sm text-muted-foreground">
            Check the batch number printed on your honey jar label and enter it below to open its exact lab test report.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Batch 1, CF-HNY-01..."
                className="w-full pl-11 pr-10 py-3 rounded-full border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear batch search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button
              type="submit"
              disabled={searching || !query.trim()}
              className="rounded-full px-7 h-12 font-semibold"
            >
              {searching ? "Verifying..." : "Verify Batch"}
            </Button>
          </form>

          {initialReports.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
              <span>Quick select:</span>
              {initialReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setQuery(r.batchNumber);
                    verifyBatch(r.batchNumber);
                  }}
                  className="px-3 py-1 rounded-full bg-muted hover:bg-primary/10 hover:text-primary font-medium transition-colors"
                >
                  {r.batchNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Verified Result */}
        {verifiedReport && (
          <div className="mt-8">
            <ReportCard report={verifiedReport} highlighted />
          </div>
        )}

        {notFoundMessage && (
          <div className="mt-6 max-w-2xl mx-auto p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p>{notFoundMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Latest 5 Batches Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl md:text-3xl font-bold">
              Recent Honey Batch Reports
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Showcasing our latest {initialReports.length || 5} tested batches (24-month best-before cycle).
            </p>
          </div>
        </div>

        {initialReports.length === 0 ? (
          <div className="bg-card border rounded-2xl p-12 text-center text-muted-foreground">
            <FlaskConical className="w-10 h-10 mx-auto mb-3 text-muted-foreground/60" />
            <p className="font-medium text-foreground">No lab reports published yet</p>
            <p className="text-sm mt-1">
              Check back soon for our latest honey batch purity certificates.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {initialReports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
