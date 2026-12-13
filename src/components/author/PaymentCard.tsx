"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import { siteConfig } from "@/src/config/site";

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentCard({ paperId }: { paperId: string }) {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePay = async () => {
    setError(null);
    setProcessing(true);
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paperId }),
      });

      const orderData = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string | null;
        mode?: "dummy" | "razorpay";
        error?: string;
      };

      if (!orderRes.ok || !orderData.orderId) {
        throw new Error(orderData.error ?? "Unable to initiate payment.");
      }

      if (orderData.mode === "dummy") {
        const verifyRes = await fetch("/api/payments/dummy-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paperId, orderId: orderData.orderId }),
        });

        const verifyData = (await verifyRes.json()) as { error?: string };
        if (!verifyRes.ok) {
          throw new Error(verifyData.error ?? "Dummy payment failed.");
        }

        router.refresh();
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay || !orderData.keyId) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: (orderData.amount ?? siteConfig.processingCharge.amount) * 100,
        currency: orderData.currency ?? siteConfig.processingCharge.currency,
        name: siteConfig.name,
        description: `Article Processing Charge (${paperId})`,
        order_id: orderData.orderId,
        handler: async (response: RazorpayCheckoutResponse) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paperId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json()) as { error?: string };
            if (!verifyRes.ok) {
              throw new Error(verifyData.error ?? "Payment verification failed.");
            }
            router.refresh();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Payment verification failed."
            );
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        theme: { color: "#9E1B32" },
      });
      rzp.open();
      return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="rounded-sm border border-crimson/30 bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Action Required · Accepted Manuscript
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
            Article Processing Charge
          </h2>
          <p className="mt-2 max-w-xl text-sm text-ink-secondary">
            {siteConfig.processingCharge.note}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-ink-muted">
            Amount Due
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold text-ink">
            {siteConfig.processingCharge.formatted}
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-crimson">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
        <p className="text-xs text-ink-muted">
          {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ? (
            <>
              Secured by <strong>Razorpay Checkout</strong>{" "}
              {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID.startsWith("rzp_test_")
                ? "(Test Mode)"
                : ""}
              .
            </>
          ) : (
            <>
              Running in <strong>Dummy Payment Mode</strong> until Razorpay keys
              are configured.
            </>
          )}
        </p>
        <button
          type="button"
          disabled={processing}
          onClick={handlePay}
          className="inline-flex items-center gap-2 rounded-sm bg-crimson px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
        >
          {processing ? <Spinner /> : null}
          <span>
            {processing
              ? "Verifying Payment…"
              : `Complete Test Payment (${siteConfig.processingCharge.formatted})`}
          </span>
        </button>
      </div>
    </div>
  );
}
