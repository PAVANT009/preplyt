import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Settings } from "lucide-react";
import { useEffect, useState } from "react";

import { DataTable } from "../data-table";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { PlansCard, type BillingPlanCard } from "./plans-card";
import {
  siAmericanexpress,
  siMastercard,
  siVisa,
  siRazorpay,
} from "simple-icons";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";

type PaymentMethod = {
  method: string;
  ending: string;
  status: "Active" | "Expired";
  dateExpired: string;
  defaultStatus: "Working" | "Not Working";
};

type PaymentMethodPageProps = {
  plans: BillingPlanCard[];
  loadingPlanKey: string | null;
  onSelectPlan: (planKey: string) => void;
  drawerOpen: boolean;
  onDrawerOpenChange: (open: boolean) => void;
};

type BrandIcon = {
  icon: typeof siVisa;
  label: string;
};

function getBrandIcon(method: string): BrandIcon | null {
  const normalized = method.trim().toLowerCase();

  if (normalized === "visa") {
    return { icon: siVisa, label: "Visa" };
  }

  if (normalized === "mastercard") {
    return { icon: siMastercard, label: "Mastercard" };
  }

  if (normalized === "amex" || normalized === "american express") {
    return { icon: siAmericanexpress, label: "American Express" };
  }

  if (normalized === "razorpay" || normalized === "razor pay") {
    return { icon: siRazorpay, label: "Razorpay" };
  }

  return null;
}

function BrandMark({ method }: { method: string }) {
  const brand = getBrandIcon(method);

  if (!brand) {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-background text-xs font-semibold text-muted-foreground">
        {method.slice(0, 1)}
      </span>
    );
  }

  return (
    <span
      className="inline-flex w-15 h-8 items-center justify-center rounded-md border border-secondary px-1 py-0.5"
      aria-label={brand.label}
      title={brand.label}
      style={{ color: `#${brand.icon.hex}` }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-full"
        role="img"
        aria-hidden="true"
      >
        <path fill="currentColor" d={brand.icon.path} />
      </svg>
    </span>
  );
}

const paymentMethods: PaymentMethod[] = [
  {
    method: "Visa",
    ending: "4242",
    status: "Active",
    dateExpired: "Mon, 19 Jan 2027",
    defaultStatus: "Not Working",
  },
  {
    method: "Mastercard",
    ending: "8118",
    status: "Expired",
    dateExpired: "Thu, 04 Apr 2024",
    defaultStatus: "Not Working",
  },
  {
    method: "Amex",
    ending: "0005",
    status: "Active",
    dateExpired: "Sun, 22 Oct 2026",
    defaultStatus: "Not Working",
  },
  {
    method: "Razorpay",
    ending: "90909",
    status: "Active",
    dateExpired: "Sun, 22 Oct 2026",
    defaultStatus: "Working",
  },
];

function statusBadgeClass(status: string) {
  if (status === "Active" || status === "Default" || status === "Paid") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "Expired" || status === "Pending") {
    return "bg-muted text-muted-foreground";
  }

  if (status === "Working") {
    return "border-emerald-500/20 bg-emerald-200/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "Not Working" || status === "Failed") {
    return "bg-red-700/10 text-red-700 dark:text-red-300";
  }

  return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300";
}

function statusDotClass(status: string) {
  if (status === "Active" || status === "Default" || status === "Working") {
    return "bg-emerald-400";
  }

  if (status === "Expired") {
    return "bg-gray-400";
  }

  if (status === "Not Working") {
    return "bg-rose-400";
  }

  return "bg-sky-400";
}

function SortableHeader({
  column,
  label,
}: {
  column: {
    getCanSort: () => boolean;
    getIsSorted: () => false | "asc" | "desc";
    toggleSorting: (desc?: boolean) => void;
  };
  label: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2 h-8 px-2"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      disabled={!column.getCanSort()}
    >
      {label}
      <ArrowUpDown className="size-3.5" />
    </Button>
  );
}

function createPaymentMethodColumns(
  onOpenSettings: (paymentMethod: PaymentMethod) => void,
): ColumnDef<PaymentMethod>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "paymentMethod",
      accessorKey: "method",
      header: ({ column }) => (
        <SortableHeader column={column} label="Payment method" />
      ),
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-2">
          <BrandMark method={row.original.method} />
          <span className="sr-only">{row.original.method}</span>
        </span>
      ),
    },
    {
      id: "ending",
      accessorKey: "ending",
      header: ({ column }) => <SortableHeader column={column} label="Ending" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          **** {row.original.ending}
        </span>
      ),
    },
    {
      id: "status",
      accessorKey: "status",
      header: ({ column }) => <SortableHeader column={column} label="Status" />,
      cell: ({ row }) => (
        <span
          className={`inline-flex h-5 items-center rounded-full px-2.5 text-xs font-medium ${statusBadgeClass(row.original.status)}`}
        >
          {row.original.status}
        </span>
      ),
    },
    {
      id: "dateExpired",
      accessorKey: "dateExpired",
      header: ({ column }) => (
        <SortableHeader column={column} label="Date expired" />
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.dateExpired}
        </span>
      ),
    },
    {
      id: "workingStatus",
      accessorKey: "defaultStatus",
      header: ({ column }) => (
        <SortableHeader column={column} label="Working status" />
      ),
      cell: ({ row }) => (
        <span
          className={`inline-flex h-5 items-center rounded-full px-2.5 text-xs font-medium ${statusBadgeClass(row.original.defaultStatus)}`}
        >
          <span
            className={`mr-1.5 size-1.5 rounded-full ${statusDotClass(row.original.defaultStatus)}`}
          />
          {row.original.defaultStatus}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="ml-2"
          aria-label="Payment method settings"
          onClick={() => onOpenSettings(row.original)}
        >
          <Settings className="size-4" />
        </Button>
      ),
      enableSorting: false,
      enableHiding: false,
    },
  ];
}

export default function PaymentMethodPage({
  plans,
  loadingPlanKey,
  onSelectPlan,
  drawerOpen,
  onDrawerOpenChange,
}: PaymentMethodPageProps) {
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethod | null>(null);
  const [isDefaultPaymentMethod, setIsDefaultPaymentMethod] = useState(false);

  useEffect(() => {
    setIsDefaultPaymentMethod(
      selectedPaymentMethod?.defaultStatus === "Working",
    );
  }, [selectedPaymentMethod]);

  const paymentMethodColumns = createPaymentMethodColumns((paymentMethod) => {
    setSelectedPaymentMethod(paymentMethod);
    setSettingsDrawerOpen(true);
  });

  return (
    <div className="flex flex-col px-0">
      <div className="flex">
        <div className="flex w-[73vw] flex-row items-end justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-2xl font-semibold">Payment methods</p>
            <p>
              Your billing will be sent from the default card shown below.
              <span className="ml-2 inline-block border-b-2 border-transparent font-bold transition-colors hover:cursor-pointer hover:border-secondary">
                Learn more
              </span>
            </p>
          </div>
        </div>
      </div>

      <Dialog open={drawerOpen} onOpenChange={onDrawerOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-2xl bg-card/95 px-6 py-4"
        >
          <DialogHeader>
            <DialogTitle>Available packages</DialogTitle>
            <DialogDescription>
              Pick a package to continue to Razorpay checkout.
            </DialogDescription>
          </DialogHeader>

          <div className="no-scrollbar mt-4 max-h-[65vh] min-h-0 overflow-y-auto pr-1">
            <PlansCard
              plans={plans}
              loadingPlanKey={loadingPlanKey}
              onSelectPlan={(planKey) => {
                onSelectPlan(planKey);
                onDrawerOpenChange(false);
              }}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={settingsDrawerOpen} onOpenChange={setSettingsDrawerOpen}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-xl bg-card/95 px-6 py-4"
        >
          <DialogHeader>
            <DialogTitle>Manage payment method</DialogTitle>
            <DialogDescription>
              {selectedPaymentMethod
                ? `${selectedPaymentMethod.method} ending in ${selectedPaymentMethod.ending}`
                : "Select a payment method to manage it."}
            </DialogDescription>
          </DialogHeader>

          {selectedPaymentMethod ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-border bg-background/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Card
                    </p>
                    <p className="mt-1 text-base font-semibold text-card-foreground">
                      {selectedPaymentMethod.method}
                    </p>
                  </div>
                  <BrandMark method={selectedPaymentMethod.method} />
                </div>

                <div className="mt-4 grid gap-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Ending</span>
                    <span className="font-medium text-card-foreground">
                      **** {selectedPaymentMethod.ending}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Status</span>
                    <span
                      className={`inline-flex h-5 items-center rounded-full px-2.5 text-xs font-medium ${statusBadgeClass(selectedPaymentMethod.status)}`}
                    >
                      {selectedPaymentMethod.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Expires</span>
                    <span className="font-medium text-card-foreground">
                      {selectedPaymentMethod.dateExpired}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Working</span>
                    <span
                      className={`inline-flex h-5 items-center rounded-full px-2.5 text-xs font-medium ${statusBadgeClass(selectedPaymentMethod.defaultStatus)}`}
                    >
                      <span
                        className={`mr-1.5 size-1.5 rounded-full ${statusDotClass(selectedPaymentMethod.defaultStatus)}`}
                      />
                      {selectedPaymentMethod.defaultStatus}
                    </span>
                  </div>
                </div>
              </div>
              {/* <div className="grid gap-2"> */}
              <div className="flex items-center space-x-2">
                {/* <Button type="button" variant="outline"> */}
                {/*   Set as default */}
                {/* </Button> */}
                {/* <Button type="button" variant="outline"> */}
                {/*   Rename card */}
                {/* </Button> */}
                {/* <Button type="button" variant="outline"> */}
                {/*   View payment history */}
                {/* </Button> */}
                {/* <Button type="button" variant="destructive"> */}
                {/*   Remove card */}
                {/* </Button> */}
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border bg-background/80 px-4 py-3">
                <div className="space-y-1">
                  <Label htmlFor="default-payment-method">
                    Default payment method
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Use this card for the next charge.
                  </p>
                </div>
                <Switch
                  id="default-payment-method"
                  checked={isDefaultPaymentMethod}
                  onCheckedChange={setIsDefaultPaymentMethod}
                />
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mt-4 w-[73vw]">
        <DataTable
          columns={paymentMethodColumns}
          data={paymentMethods}
          initialSorting={[{ id: "paymentMethod", desc: false }]}
          emptyMessage="No payment methods found."
          getRowId={(row) => `${row.method}-${row.ending}`}
        />
      </div>
    </div>
  );
}
