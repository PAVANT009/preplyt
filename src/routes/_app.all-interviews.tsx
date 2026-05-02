import { useEffect, useMemo, useState } from "react";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import {
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Search,
} from "lucide-react";

import { api } from "convex/_generated/api";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { Input } from "#/components/ui/input";

type SessionStatus = "all" | "pending" | "processing" | "completed" | "failed";

type InterviewRow = {
  id: string;
  sessionName: string;
  prompt: string;
  status: string;
  transcriptStatus?: string;
  recordingStatus?: string;
  createdAt: number;
  searchText: string;
};

const statusOptions: SessionStatus[] = [
  "all",
  "pending",
  "processing",
  "completed",
  "failed",
];

function formatDateTime(createdTime: number) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(createdTime);
}

function formatRelativeTime(createdTime: number) {
  const deltaMs = Date.now() - createdTime;
  const deltaDays = Math.floor(deltaMs / (1000 * 60 * 60 * 24));

  if (deltaDays <= 0) {
    const deltaHours = Math.floor(deltaMs / (1000 * 60 * 60));
    if (deltaHours <= 0) {
      const deltaMinutes = Math.floor(deltaMs / (1000 * 60));
      return `${Math.max(deltaMinutes, 1)}m ago`;
    }
    return `${deltaHours}h ago`;
  }

  if (deltaDays === 1) {
    return "1 day ago";
  }

  return `${deltaDays} days ago`;
}

function previewText(text: string, maxLength = 96) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1).trim()}...`;
}

function statusBadgeClass(status: string) {
  switch (status) {
    case "completed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "processing":
      return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300";
    case "failed":
      return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300";
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
}

function transcriptBadge(status?: string) {
  if (status === "ready") {
    return "Ready";
  }

  if (status === "recording") {
    return "Recording";
  }

  if (status === "failed") {
    return "Failed";
  }

  return "Pending";
}

function recordingBadge(status?: string) {
  if (status === "ready") {
    return "Ready";
  }

  if (status === "recording") {
    return "Recording";
  }

  if (status === "failed") {
    return "Failed";
  }

  return "Pending";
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

export const Route = createFileRoute("/_app/all-interviews")({
  component: AllInterviewsRoute,
});

function AllInterviewsRoute() {
  const { data: sessions } = useSuspenseQuery(convexQuery(api.tasks.get, {}));
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SessionStatus>("all");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const rows = useMemo<InterviewRow[]>(() => {
    return sessions.map((session) => ({
      id: session._id,
      sessionName: session.sessionName,
      prompt: session.prompt,
      status: session.status || "pending",
      transcriptStatus: session.streamTranscriptStatus,
      recordingStatus: session.streamRecordingStatus,
      createdAt: session._creationTime,
      searchText: [
        session.sessionName,
        session.prompt,
        session.extractedContent || "",
        session.streamTranscriptText || "",
      ]
        .join(" ")
        .toLowerCase(),
    }));
  }, [sessions]);

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus = status === "all" || row.status === status;
      const matchesSearch = !query || row.searchText.includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [rows, search, status]);

  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [search, status]);

  const columns = useMemo<ColumnDef<InterviewRow>[]>(() => {
    return [
      {
        accessorKey: "sessionName",
        header: ({ column }) => (
          <SortableHeader column={column} label="Interview" />
        ),
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="truncate font-medium text-card-foreground">
              {row.original.sessionName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {formatRelativeTime(row.original.createdAt)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "prompt",
        header: "Prompt",
        cell: ({ row }) => (
          <p className="max-w-[360px] truncate text-sm text-muted-foreground">
            {previewText(row.original.prompt, 120)}
          </p>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <SortableHeader column={column} label="Status" />
        ),
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={statusBadgeClass(row.original.status)}
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "transcriptStatus",
        header: "Transcript",
        cell: ({ row }) => (
          <Badge variant="outline">
            {transcriptBadge(row.original.transcriptStatus)}
          </Badge>
        ),
      },
      {
        accessorKey: "recordingStatus",
        header: "Recording",
        cell: ({ row }) => (
          <Badge variant="outline">
            {recordingBadge(row.original.recordingStatus)}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <SortableHeader column={column} label="Created" />
        ),
        cell: ({ row }) => (
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              <span>{formatDateTime(row.original.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock3 className="size-3.5" />
              <span>{formatRelativeTime(row.original.createdAt)}</span>
            </div>
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Button asChild variant="outline" size="sm" className="ml-auto flex">
            <Link to="/session/$id" params={{ id: row.original.id }}>
              Open
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ),
      },
    ];
  }, []);

  const table = useReactTable({
    data: visibleRows,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search interviews, prompts, transcript text..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <Button
                key={option}
                type="button"
                variant={status === option ? "default" : "outline"}
                size="sm"
                onClick={() => setStatus(option)}
                className="capitalize"
              >
                {option}
              </Button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/90 shadow-sm backdrop-blur">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-16 text-center"
                  >
                    <div className="mx-auto max-w-md space-y-2">
                      <p className="text-base font-medium text-card-foreground">
                        No interviews found
                      </p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Try a different search term or status filter, or create
                        a new interview to start filling this page.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {table.getRowModel().rows.length} of {visibleRows.length}{" "}
              interviews
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <div className="text-sm text-muted-foreground">
                Page {table.getState().pagination.pageIndex + 1} of{" "}
                {table.getPageCount() || 1}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
