import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { Button } from "../ui/button";

function ActivePill() {
  return (
    <span className="inline-flex h-5  items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
      <span className="mr-1.5 size-1.5 rounded-full bg-emerald-400" />
      Active
    </span>
  );
}

type CurrentPlanProps = {
  onAddNewCard: () => void;
};

export const CurrentPlan = ({ onAddNewCard }: CurrentPlanProps) => {
  const data = useQuery(api.billing.getDashboard, {});
  const currentPlan = data?.summary?.currentPlan;

  return (
    <div>
      <div>
        <div className="flex flex-row gap-3 items-center mb-2">
          <p className="font-semibold text-2xl">Billing</p>
          {currentPlan && <ActivePill />}
        </div>
        <p>
          Information about your current plan and your next billig period.{" "}
          <span className="ml-2 inline-block border-b-2 border-transparent font-bold transition-colors hover:cursor-pointer hover:border-secondary">
            Learn more
          </span>
        </p>
      </div>
      <div className="mx-2 my-3 bg-card/50 rounded-2xl px-8 py-5 border border-border flex flex-row items-center justify-between [&>div>p:first-child]:font-semibold  [&>div>p:first-child]:text-sm [&>div>p:first-child]:text-gray-300   [&>div>p:first-child]:mb-4 [&>div>p:nth-child(2)]:font-bold ">
        <div>
          <p>your plan</p>
          <p>{currentPlan?.name ?? "No Plan"}</p>
        </div>
        <div>
          <p>Total amount</p>
          <p>{currentPlan?.amount ?? "—"}</p>
        </div>
        <div>
          <p>Credits</p>
          <p>{currentPlan?.credits ?? "—"}</p>
        </div>
        <div>
          <p>Next billing date</p>
          <p>{currentPlan?.nextBillingDate ?? "—"}</p>
        </div>
        <Button type="button" onClick={onAddNewCard}>
          Edit plan
        </Button>
      </div>
    </div>
  );
};
