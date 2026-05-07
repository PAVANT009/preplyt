import { AlertCircle, Mail, User } from "lucide-react";
import { useState } from "react";

import { Input } from "#/components/ui/input";

import PaymentMethodPage from "./payment-method";
import Invoices from "./invoices";
import type { BillingPlanCard } from "./plans-card";
import { CurrentPlan } from "./current-plan";

type BillingPageProps = {
  plans: BillingPlanCard[];
  loadingPlanKey: string | null;
  onSelectPlan: (planKey: string) => void;
  customerName: string;
  onCustomerNameChange: (value: string) => void;
  customerEmail: string;
  onCustomerEmailChange: (value: string) => void;
  statusMessage: string | null;
  errorMessage: string | null;
};

export default function BillingPage({
  plans,
  loadingPlanKey,
  onSelectPlan,
  customerName,
  onCustomerNameChange,
  customerEmail,
  onCustomerEmailChange,
  statusMessage,
  errorMessage,
}: BillingPageProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="relative px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-6">
        <CurrentPlan onAddNewCard={() => setDrawerOpen(true)} />
        <section>
          {statusMessage ? (
            <p className="mt-4 rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-muted-foreground">
              {statusMessage}
            </p>
          ) : null}

          {errorMessage ? (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{errorMessage}</span>
            </p>
          ) : null}
        </section>

        <PaymentMethodPage
          plans={plans}
          loadingPlanKey={loadingPlanKey}
          onSelectPlan={onSelectPlan}
          drawerOpen={drawerOpen}
          onDrawerOpenChange={setDrawerOpen}
        />
        <Invoices />
      </div>
    </div>
  );
}
