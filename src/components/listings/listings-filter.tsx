"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const statuses = [
  { value: undefined, label: "All" },
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "sold", label: "Sold" },
  { value: "excluded", label: "Hidden" },
];

export function ListingsFilter({
  currentStatus,
}: {
  currentStatus?: string;
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {statuses.map(({ value, label }) => (
        <Link
          key={label}
          href={value ? `/listings?status=${value}` : "/listings"}
        >
          <Button
            variant={currentStatus === value || (!currentStatus && !value) ? "default" : "outline"}
            size="sm"
          >
            {label}
          </Button>
        </Link>
      ))}
    </div>
  );
}
