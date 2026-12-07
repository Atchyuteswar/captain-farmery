"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Copy, Check, Download, ExternalLink, QrCode } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function BatchQRCodeCard({
  configuredBaseUrl,
}: {
  configuredBaseUrl?: string;
}) {
  const [qrUrl, setQrUrl] = useState(
    configuredBaseUrl ? `${configuredBaseUrl.replace(/\/$/, "")}/lab-reports` : ""
  );
  const [pngDataUrl, setPngDataUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const resolvedOrigin =
      configuredBaseUrl?.replace(/\/$/, "") || window.location.origin;
    const targetUrl = `${resolvedOrigin}/lab-reports`;
    setQrUrl(targetUrl);

    QRCode.toDataURL(targetUrl, {
      width: 1024,
      margin: 2,
      color: {
        dark: "#1B5E20",
        light: "#FFFFFF",
      },
    })
      .then(setPngDataUrl)
      .catch((err) => console.error("QR PNG generation failed:", err));

    QRCode.toString(targetUrl, {
      type: "svg",
      margin: 2,
      color: {
        dark: "#1B5E20",
        light: "#FFFFFF",
      },
    })
      .then(setSvgMarkup)
      .catch((err) => console.error("QR SVG generation failed:", err));
  }, [configuredBaseUrl]);

  const copyUrl = async () => {
    if (!qrUrl) return;
    await navigator.clipboard.writeText(qrUrl);
    setCopied(true);
    toast.success("QR URL copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement("a");
    a.href = pngDataUrl;
    a.download = "captain-farmery-honey-lab-reports-qr.png";
    a.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "captain-farmery-honey-lab-reports-qr.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-background border rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-40 h-40 shrink-0 rounded-2xl border bg-white p-3 flex items-center justify-center">
          {pngDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pngDataUrl}
              alt="Constant Honey Batch Lab Reports QR Code"
              className="w-full h-full object-contain"
            />
          ) : (
            <QrCode className="w-12 h-12 text-muted-foreground animate-pulse" />
          )}
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full">
              Permanent Jar Label QR Code
            </span>
            <h2 className="text-xl font-bold mt-2">
              Constant Honey Batch Verification URL
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Print this single QR code on all honey jar labels. Customers scan it to reach the batch verification page, where the latest 5 active test reports are showcased and any active batch number can be verified.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <code className="flex-1 px-3.5 py-2.5 rounded-xl bg-muted text-xs sm:text-sm font-mono truncate border">
              {qrUrl || "/lab-reports"}
            </code>
            <Button type="button" variant="outline" onClick={copyUrl} className="shrink-0">
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy URL
                </>
              )}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={downloadPng}
              disabled={!pngDataUrl}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PNG (Print)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadSvg}
              disabled={!svgMarkup}
            >
              <Download className="w-4 h-4 mr-2" />
              Download SVG
            </Button>
            <Link
              href="/lab-reports"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              Preview Public Page
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
