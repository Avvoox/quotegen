"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  FileText,
  Download,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
} from "lucide-react";

const STORAGE_KEY = "quotegen_onboarding_seen";

const steps = [
  {
    icon: Building2,
    title: "Set up your company profile",
    description:
      "Go to Settings → Company Profile and add your business name, logo, address, currency, and default tax rate. You only do this once — these details auto-fill on every quote.",
  },
  {
    icon: Users,
    title: "Add your first client",
    description:
      "Go to Clients → Add Client. Enter your customer's name, email, and address. Saved clients can be reused on future quotes so you never retype their details.",
  },
  {
    icon: FileText,
    title: "Create a quotation",
    description:
      "Click New Quote on your dashboard. Pick a client, add line items with descriptions and prices (totals calculate automatically), apply tax or a discount, and add your payment terms.",
  },
  {
    icon: Download,
    title: "Download the PDF",
    description:
      "Click Export PDF to get a clean, branded quotation with your logo and details — ready to send to your client.",
  },
  {
    icon: BarChart2,
    title: "Track the status",
    description:
      "Move each quote through Draft → Sent → Accepted / Rejected / Expired. Your dashboard shows a live summary so you always know where things stand.",
  },
];

export function OnboardingGuide() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setOpen(true);
    }
  }, []);

  function handleOpen() {
    setCurrent(0);
    setOpen(true);
  }

  function handleDismiss() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  const isLast = current === steps.length - 1;
  const step = steps[current];
  const Icon = step.icon;

  return (
    <>
      <button
        onClick={handleOpen}
        title="How to use QuoteGen"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <HelpCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Guide</span>
      </button>

      <Dialog open={open} onOpenChange={(v) => { if (!v) handleDismiss(); }}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
          {/* Progress dots */}
          <div className="flex items-center px-6 pt-5 pb-0">
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === current
                      ? "w-5 bg-primary"
                      : i < current
                      ? "w-1.5 bg-primary/40"
                      : "w-1.5 bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Step content */}
          <div className="px-6 py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Icon className="h-8 w-8" />
            </div>
            <p className="mt-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Step {current + 1} of {steps.length}
            </p>
            <h2 className="mt-2 text-lg font-semibold">{step.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {step.description}
            </p>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between border-t px-6 py-4">
            {current > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrent((c) => c - 1)}
                className="gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <span />
            )}

            {isLast ? (
              <Button size="sm" onClick={handleDismiss}>
                Get started
              </Button>
            ) : (
              <Button size="sm" onClick={() => setCurrent((c) => c + 1)} className="gap-1">
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
