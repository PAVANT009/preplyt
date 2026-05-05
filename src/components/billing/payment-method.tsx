import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Settings } from "lucide-react";
import { useState } from "react";

import { DataTable } from "../data-table";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../ui/drawer";
import { PlansCard, type BillingPlanCard } from "./plans-card";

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
};

const paymentMethods: PaymentMethod[] = [
  {
    method: "Visa",
    ending: "4242",
    status: "Active",
    dateExpired: "Mon, 19 Jan 2027",
    defaultStatus: "Working",
  },
  {
    method: "Mastercard",
    ending: "8118",
    status: "Expired",
    dateExpired: "Thu, 04 Apr 2024",
    defaultStatus: "Working",
  },
  {
    method: "Amex",
    ending: "0005",
    status: "Active",
    dateExpired: "Sun, 22 Oct 2026",
    defaultStatus: "Not Working",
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

const paymentMethodColumns: ColumnDef<PaymentMethod>[] = [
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
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-flex h-7 items-center rounded-md border-2 border-border p-1 text-muted-foreground">
          {row.original.method}
        </span>
        <span>{row.original.method}</span>
      </span>
    ),
  },
  {
    id: "ending",
    accessorKey: "ending",
    header: ({ column }) => <SortableHeader column={column} label="Ending" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">**** {row.original.ending}</span>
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
      <span className="text-muted-foreground">{row.original.dateExpired}</span>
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
    cell: () => (
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="ml-2"
        aria-label="Payment method settings"
      >
        <Settings className="size-4" />
      </Button>
    ),
    enableSorting: false,
    enableHiding: false,
  },
];

export default function PaymentMethodPage({
  plans,
  loadingPlanKey,
  onSelectPlan,
}: PaymentMethodPageProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col px-0">
      <div className="flex">
        <div className="flex w-[73vw] flex-row items-end justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-3xl font-semibold">Payment methods</p>
            <p>
              Your billing will be sent from the default card shown below.
              <span className="ml-2 inline-block border-b-2 border-transparent font-bold transition-colors hover:cursor-pointer hover:border-secondary">
                Learn more
              </span>
            </p>
          </div>
          <Button type="button" onClick={() => setDrawerOpen(true)}>
            Add new card
          </Button>
        </div>
      </div>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} direction="right">
        <DrawerContent
          size="lg"
          className="no-scrollbar bg-card/95 px-6 py-4 overflow-hidden"
        >
          <DrawerHeader className="px-0">
            <DrawerTitle>Available packages</DrawerTitle>
            <DrawerDescription>
              Pick a package to continue to Razorpay checkout.
            </DrawerDescription>
          </DrawerHeader>

          <div className="no-scrollbar mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
            <PlansCard
              plans={plans}
              loadingPlanKey={loadingPlanKey}
              onSelectPlan={(planKey) => {
                onSelectPlan(planKey);
                setDrawerOpen(false);
              }}
            />
          </div>

          <DrawerFooter className="px-0">
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                Close
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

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
