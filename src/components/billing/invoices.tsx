import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Download } from "lucide-react"

import { DataTable } from "../data-table"
import { Button } from "../ui/button"

type Invoice = {
  invoiceId: string
  dateSent: string
  amount: string
  plan: string
  status: "Paid" | "Pending" | "Failed"
}

const invoices: Invoice[] = [
  {
    invoiceId: "INV-1001",
    dateSent: "Mon, 19 Jan 2027",
    amount: "Rs. 1.00",
    plan: "Starter",
    status: "Paid",
  },
  {
    invoiceId: "INV-1002",
    dateSent: "Wed, 14 Feb 2027",
    amount: "Rs. 2.00",
    plan: "Growth",
    status: "Pending",
  },
  {
    invoiceId: "INV-1003",
    dateSent: "Thu, 04 Apr 2027",
    amount: "Rs. 3.00",
    plan: "Team",
    status: "Failed",
  },
]

function statusBadgeClass(status: Invoice["status"]) {
  if (status === "Paid") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
  }

  if (status === "Pending") {
    return "bg-muted text-muted-foreground"
  }

  return "bg-red-700/10 text-red-700 dark:text-red-300"
}

function InvoiceStatusIcon({ status }: { status: Invoice["status"] }) {
  if (status === "Paid") {
    return <span className="size-1.5 rounded-full bg-emerald-400" />
  }

  if (status === "Pending") {
    return <span className="size-1.5 rounded-full bg-gray-400" />
  }

  return <span className="size-1.5 rounded-full bg-rose-400" />
}

function SortableHeader({
  column,
  label,
}: {
  column: {
    getCanSort: () => boolean
    getIsSorted: () => false | "asc" | "desc"
    toggleSorting: (desc?: boolean) => void
  }
  label: string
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
  )
}

const invoiceColumns: ColumnDef<Invoice>[] = [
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
    header: ({ column }) => <SortableHeader column={column} label="Date sent" />,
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
]

export default function Invoices() {
  return (
    <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Invoices</p>
          <h2 className="mt-1 text-xl font-semibold text-card-foreground">
            Recent invoices
          </h2>
        </div>
      </div>

      <DataTable
        columns={invoiceColumns}
        data={invoices}
        initialSorting={[{ id: "invoiceId", desc: false }]}
        emptyMessage="No invoices found."
        getRowId={(row) => row.invoiceId}
      />
    </section>
  )
}
