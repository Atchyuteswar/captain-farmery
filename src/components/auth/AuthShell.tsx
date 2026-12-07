import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, Sprout, Lock } from "lucide-react";

export default function AuthShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left Brand Showcase Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#145214] text-white p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #66BB6A 0%, transparent 45%), radial-gradient(circle at 80% 80%, #2E7D32 0%, transparent 50%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="bg-white/95 rounded-xl px-3 py-1.5 shadow-sm">
              <Image
                src="/logo.png"
                alt="Captain Farmery"
                width={130}
                height={42}
                className="object-contain"
              />
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Store
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium tracking-wide uppercase">
            <Sprout className="w-3.5 h-3.5 text-brand-300" />
            Rooted in Tradition, Driven by Purity
          </span>
          <h1 className="font-serif text-4xl xl:text-5xl font-bold leading-tight">
            Pure farm-to-home goodness, delivered.
          </h1>
          <p className="text-white/80 text-base leading-relaxed">
            Access your orders, track deliveries, manage saved addresses, and verify lab-tested honey batches from your Captain Farmery account.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 pt-8 border-t border-white/15 text-sm text-white/85">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-brand-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">100% Lab-Tested</p>
              <p className="text-xs text-white/70">Batch-verified purity reports</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-brand-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Encrypted Access</p>
              <p className="text-xs text-white/70">Protected sessions &amp; checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center items-center px-4 py-10 sm:px-8 lg:px-14 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Header */}
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="Captain Farmery"
                width={130}
                height={42}
                className="object-contain"
              />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Store
            </Link>
          </div>

          <div className="bg-card border rounded-3xl p-7 sm:p-9 shadow-subtle space-y-7">
            <div className="space-y-2">
              <h2 className="font-serif text-3xl font-bold text-foreground tracking-tight">
                {title}
              </h2>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {children}
          </div>

          <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-primary" />
            Secured with encrypted sessions and brute-force protection
          </p>
        </div>
      </div>
    </div>
  );
}
