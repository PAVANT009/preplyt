import { CreditCard, Loader2, ShieldCheck, Check } from "lucide-react";

import { Button } from "#/components/ui/button";
import { formatRupees } from "convex/billingShared";

export type BillingPlanCard = {
  key: string;
  name: string;
  description: string;
  amountPaise: number;
  currency: string;
  credits: number;
  durationDays: number;
  highlighted?: boolean;
};

type PlansCardProps = {
  plans: BillingPlanCard[];
  loadingPlanKey: string | null;
  onSelectPlan: (planKey: string) => void;
};

export function PlansCard({
  plans,
  loadingPlanKey,
  onSelectPlan,
}: PlansCardProps) {
  return (
    <section className="no-scrollbar max-h-[calc(100vh-12rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Available plans
          </p>
          <h2 className="mt-1 text-xl font-semibold text-card-foreground">
            Choose a package
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          Verified checkout
        </div>
      </div>

      <div className="grid gap-4 md:grid-rows-3">
        {plans.map((plan) => {
          const loading = loadingPlanKey === plan.key;

          return (
            <article
              key={plan.key}
              className={`flex h-full flex-col rounded-3xl border p-5 shadow-sm transition ${
                plan.highlighted
                  ? "border-primary/30 bg-primary/5"
                  : "border-border bg-background/80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {plan.name}
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold text-card-foreground">
                    {formatRupees(plan.amountPaise)}
                  </h3>
                </div>
                {plan.highlighted ? (
                  <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                    Popular
                  </span>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {plan.description}
              </p>

              <div className="mt-5 space-y-2 text-sm text-card-foreground">
                <FeatureRow label={`${plan.credits} credits`} />
                <FeatureRow label={`${plan.durationDays} day billing cycle`} />
                <FeatureRow label={`${plan.currency} pricing`} />
              </div>

              <Button
                type="button"
                className="mt-6 "
                onClick={() => onSelectPlan(plan.key)}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 size-4" />
                )}
                {loading ? "Opening..." : "Pay with Razorpay"}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FeatureRow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Check className="size-4 text-emerald-500" />
      <span>{label}</span>
    </div>
  );
}
