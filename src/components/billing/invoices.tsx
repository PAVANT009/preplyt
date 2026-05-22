import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Download } from "lucide-react";

import { DataTable } from "../data-table";
import { Button } from "../ui/button";

type Invoice = {
  _id: string;
  invoiceId: string;
  dateSent: string;
  amount: string;
  plan: string;
  status: "Paid" | "Pending" | "Failed";
};

function escapePdfText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function buildInvoicePdf(invoice: Invoice) {
  const lines = [
    "Invoice details",
    `Invoice ID: ${invoice.invoiceId}`,
    `Date sent: ${invoice.dateSent}`,
    `Amount: ${invoice.amount}`,
    `Plan: ${invoice.plan}`,
    `Status: ${invoice.status}`,
  ];

  const contentLines = [
    "BT",
    "/F1 18 Tf",
    "72 740 Td",
    `(${escapePdfText(lines[0])}) Tj`,
    "/F1 12 Tf",
    "0 -32 Td",
    ...lines.slice(1).map((line, index) => {
      const prefix = index === 0 ? "" : "0 -22 Td\n";
      return `${prefix}(${escapePdfText(line)}) Tj`;
    }),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${contentLines.length} >>\nstream\n${contentLines}\nendstream`,
  ];

  const chunks: string[] = ["%PDF-1.4\n"];
  const offsets: number[] = [0];
  let position = chunks[0].length;

  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(position);
    const object = `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
    chunks.push(object);
    position += object.length;
  }

  const xrefStart = position;
  const xrefEntries = [
    "0000000000 65535 f ",
    ...offsets
      .slice(1)
      .map((offset) => offset.toString().padStart(10, "0") + " 00000 n "),
  ];

  chunks.push(
    `xref\n0 ${objects.length + 1}\n${xrefEntries.join("\n")}\ntrailer\n<< /Size ${
      objects.length + 1
    } /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`,
  );

  return new Blob([chunks.join("")], { type: "application/pdf" });
}

function downloadInvoicePdf(invoice: Invoice) {
  const blob = buildInvoicePdf(invoice);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${invoice.invoiceId}.pdf`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function statusBadgeClass(status: Invoice["status"]) {
  if (status === "Paid") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "Pending") {
    return "bg-muted text-muted-foreground";
  }

  return "bg-red-700/10 text-red-700 dark:text-red-300";
}

function InvoiceStatusIcon({ status }: { status: Invoice["status"] }) {
  if (status === "Paid") {
    return <span className="size-1.5 rounded-full bg-emerald-400" />;
  }

  if (status === "Pending") {
    return <span className="size-1.5 rounded-full bg-gray-400" />;
  }

  return <span className="size-1.5 rounded-full bg-rose-400" />;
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
    header: ({ column }) => (
      <SortableHeader column={column} label="Date sent" />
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
    cell: ({ row }) => (
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="ml-2"
        aria-label="Download invoice"
        onClick={() => downloadInvoicePdf(row.original)}
      >
        <Download className="size-4" />
      </Button>
    ),
    enableSorting: false,
    enableHiding: false,
  },
];

export default function Invoices() {
  const data = useQuery(api.billing.getDashboard, {});
  
  const invoices: Invoice[] = (data?.payments || []).map((payment: any) => ({
    _id: payment._id,
    invoiceId: payment.receipt,
    dateSent: new Date(payment.paidAt || payment._creationTime).toLocaleDateString("en-US", { 
      weekday: "short", 
      year: "numeric", 
      month: "short", 
      day: "numeric" 
    }),
    amount: `Rs. ${(payment.amountPaise / 100).toFixed(2)}`,
    plan: payment.planName,
    status: payment.status === "paid" ? "Paid" : payment.status === "pending" ? "Pending" : "Failed",
  }));

  return (
    <div className="flex flex-col px-0">
      <div className="flex">
        <div className="flex w-[73vw] flex-row items-end justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-2xl font-semibold">Invoices</p>
            <p>
              Invoices are genrated every 30 days and send to your default
              payment method.
              <span className="ml-2 inline-block border-b-2 border-transparent font-bold transition-colors hover:cursor-pointer hover:border-secondary">
                Learn more
              </span>
            </p>
          </div>
        </div>
      </div>
      <section className="rounded-3xl mt-4 border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Invoices
            </p>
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
          getRowId={(row) => row._id}
        />
      </section>
    </div>
  );
}
