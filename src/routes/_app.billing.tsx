import { useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { DataTable } from "#/components/data-table";
import { Input } from "#/components/ui/input";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Download, Settings } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/billing")({
  component: RouteComponent,
});

const BillingDetails = [
  {
    title: "Your plan",
    value: "Team Premium",
  },

  {
    title: "Total amount",
    value: "120.00 USD",
  },
  {
    title: "Cycle",
    value: "Montly",
  },
  { title: "Next billing date", value: "Mon, 19 Jan 2027" },
  { title: "Members", value: "12 members" },
];

const paymentMethods = [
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

const invoices = [
  {
    invoiceId: "INV-1001",
    dateSent: "Mon, 19 Jan 2027",
    amount: "120.00 USD",
    plan: "Team Premium",
    status: "Paid",
  },
  {
    invoiceId: "INV-1002",
    dateSent: "Wed, 14 Feb 2027",
    amount: "120.00 USD",
    plan: "Team Premium",
    status: "Pending",
  },
  {
    invoiceId: "INV-1003",
    dateSent: "Thu, 04 Apr 2027",
    amount: "120.00 USD",
    plan: "Team Premium",
    status: "Failed",
  },
];

type PaymentMethod = {
  method: string;
  ending: string;
  status: string;
  dateExpired: string;
  defaultStatus: string;
};

type Invoice = {
  invoiceId: string;
  dateSent: string;
  amount: string;
  plan: string;
  status: string;
};

function VisaIcon() {
  return (
    <span className="inline-flex h-4 min-w-7 items-center justify-center rounded-[3px] bg-[#1A1F71] px-1 text-[9px] font-black leading-none tracking-[0.12em] text-white">
      VISA
    </span>
  );
}

function MastercardIcon() {
  return (
    <svg viewBox="0 0 48 16" aria-hidden="true" className="h-3 w-auto">
      <circle cx="20" cy="8" r="5.8" fill="#EB001B" />
      <circle cx="28" cy="8" r="5.8" fill="#F79E1B" />
      <path
        d="M24 3.4c1.3 1.1 2.1 2.7 2.1 4.6s-.8 3.5-2.1 4.6c-1.3-1.1-2.1-2.7-2.1-4.6s.8-3.5 2.1-4.6Z"
        fill="#FF5F00"
      />
    </svg>
  );
}

function AmexIcon() {
  return (
    <span className="inline-flex h-4 min-w-8 items-center justify-center rounded-[3px] bg-[#006FCF] px-1 text-[9px] font-black leading-none tracking-[0.08em] text-white">
      AMEX
    </span>
  );
}

function GPayIcon() {
  return (
    <svg viewBox="0 0 48 16" aria-hidden="true" className="h-3 w-auto">
      <path
        d="M7.1 1.4c1.7 0 3 .6 3.9 1.6L9.1 4.9c-.5-.6-1.3-1-2.3-1-1.9 0-3.3 1.5-3.3 3.4 0 2 1.4 3.5 3.4 3.5 1.4 0 2.4-.7 2.8-1.7H6.8V7.4h5.6c0 .2 0 .6-.1.9C12 11.5 9.8 14 6.8 14 3.4 14.0.9 11.4.9 8.3.9 5 3.4 1.4 7.1 1.4Zm11.2 0c2.6 0 4.3 1.6 4.3 4s-1.7 4.1-4.3 4.1h-2V14h-2.6V1.4h4.6Zm-.2 5.9c1.1 0 1.8-.6 1.8-1.8 0-1.1-.7-1.7-1.8-1.7h-1.8v3.5H18.1Zm10.8-5.9 4.9 12.6h-2.8l-1-2.6h-4.6l-1 2.6h-2.7l4.9-12.6h2.3Zm.4 7.8-1.5-4-1.5 4h3Zm10.1-7.8-2.7 5.1V14h-2.6V8.5l-2.7-5.1h3l1.1 2.4 1.1-2.4h2.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PaymentMethodIcon({ method }: { method: string }) {
  const normalized = method.trim().toLowerCase();

  if (normalized === "visa") {
    return <VisaIcon />;
  }

  if (normalized === "mastercard" || normalized === "master card") {
    return <MastercardIcon />;
  }

  if (normalized === "amex" || normalized === "american express") {
    return <AmexIcon />;
  }

  if (normalized === "gpay" || normalized === "google pay") {
    return <GPayIcon />;
  }

  return null;
}

function statusBadgeClass(status: string) {
  if (status === "Active" || status === "Default" || status === "Paid") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "Expired" || status === "Pending") {
    return "bg-muted text-muted-foreground ";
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

function InvoiceStatusIcon({ status }: { status: string }) {
  if (status === "Paid") {
    return <span className="size-1.5 rounded-full bg-emerald-400" />;
  }

  if (status === "Pending") {
    return <span className="size-1.5 rounded-full bg-gray-400" />;
  }

  if (status === "Failed") {
    return <span className="size-1.5 rounded-full bg-rose-400" />;
  }

  return <span className="size-1.5 rounded-full bg-sky-400" />;
}

function SortableHeader({
  column,
  label,
}: {
  column: {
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
        <span className="inline-flex border-2 border-border p-1 h-7 rounded-md items-center text-muted-foreground">
          <PaymentMethodIcon method={row.original.method} />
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

const invoiceColumns: ColumnDef<Invoice>[] = [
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
    id: "invoiceId",
    accessorKey: "invoiceId",
    header: ({ column }) => (
      <SortableHeader column={column} label="Invoice Id" />
    ),
    cell: ({ row }) => (
      <span className="font-medium text-card-foreground">
        {row.original.invoiceId}
      </span>
    ),
  },
  {
    id: "dateSent",
    accessorKey: "dateSent",
    header: ({ column }) => (
      <SortableHeader column={column} label="Data sent" />
    ),
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.dateSent}</span>
    ),
  },
  {
    id: "amount",
    accessorKey: "amount",
    header: ({ column }) => <SortableHeader column={column} label="Amount" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.amount}</span>
    ),
  },
  {
    id: "plan",
    accessorKey: "plan",
    header: ({ column }) => <SortableHeader column={column} label="Plan" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.plan}</span>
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
        <span className="mr-1.5 inline-flex items-center">
          <InvoiceStatusIcon status={row.original.status} />
        </span>
        {row.original.status}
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
        aria-label="Download invoice"
      >
        <Download className="size-4" />
      </Button>
    ),
    enableSorting: false,
    enableHiding: false,
  },
];

function RouteComponent() {
  const [invoiceSearch, setInvoiceSearch] = useState("");

  const filteredInvoices = useMemo(() => {
    const query = invoiceSearch.trim().toLowerCase();
    if (!query) {
      return invoices;
    }

    return invoices.filter((invoice) =>
      invoice.invoiceId.toLowerCase().includes(query),
    );
  }, [invoiceSearch]);

  return (
    <div className="flex flex-col px-12">
      <div className="flex flex-col">
        <div className="flex items-end gap-3 flex-row">
          <p className="text-3xl font-semibold pb-0.5">Billing</p>
          <p className="bg-green-950 flex items-center gap-1.5 px-2 rounded-md">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <p className="text-green-300">Active</p>
          </p>
        </div>
        <p>
          Information about your current plan and your next billing period.
          <span className="inline-block font-bold ml-2 border-b-2 border-transparent hover:cursor-pointer transition-colors hover:border-secondary ">
            Learn more
          </span>
        </p>
      </div>
      <div className="w-[73vw] px-4 bg-card/80 flex flex-row border-2 border-border rounded-md my-4 items-center justify-between">
        <div className="flex gap-2">
          {BillingDetails.map((be) => (
            <div className="flex flex-col gap-4 w-fit items-center px-4 py-5">
              <p className="text-sm text-card-foreground/50">{be.title}</p>
              <p className="font-semibold">{be.value}</p>
            </div>
          ))}
        </div>
        <button className="border border-border rounded-md bg-primary text-primary-foreground px-3 py-1 text-sm flex items-center justify-center">
          Edit Plan
        </button>
      </div>
      <div className="flex">
        <div className="w-[73vw] flex flex-row justify-between items-end">
          <div className="flex flex-col gap-2">
            <p className="text-3xl font-semibold">Payment methods</p>
            <p>
              Your billing will be sent from the default card shown below.
              <span className="inline-block font-bold ml-2 border-b-2 border-transparent hover:cursor-pointer transition-colors hover:border-secondary ">
                Learn more.
              </span>
            </p>
          </div>
          <Button>Add new card</Button>
        </div>
      </div>
      <div className="mt-4 w-[73vw]">
        <DataTable
          columns={paymentMethodColumns}
          data={paymentMethods}
          initialSorting={[{ id: "paymentMethod", desc: false }]}
          emptyMessage="No payment methods found."
          getRowId={(row) => `${row.method}-${row.ending}`}
        />
      </div>
      <div className="flex">
        <div className="w-[73vw] mt-4 flex flex-row justify-between items-end">
          <div className="flex flex-col gap-2">
            <p className="text-3xl font-semibold">Invoices</p>
            <p>
              Invoices are generated every 30 days and send to your default
              payment method.
              <span className="inline-block font-bold ml-2 border-b-2 border-transparent hover:cursor-pointer transition-colors hover:border-secondary ">
                Learn more
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={invoiceSearch}
              onChange={(event) => setInvoiceSearch(event.target.value)}
              placeholder="Search invoice ID"
              className="w-56"
            />
            <Button>Download all</Button>
          </div>
        </div>
      </div>
      <div className="my-4 w-[73vw]">
        <DataTable
          columns={invoiceColumns}
          data={filteredInvoices}
          initialSorting={[{ id: "invoiceId", desc: false }]}
          emptyMessage="No invoices found."
          getRowId={(row) => row.invoiceId}
        />
      </div>
    </div>
  );
}
