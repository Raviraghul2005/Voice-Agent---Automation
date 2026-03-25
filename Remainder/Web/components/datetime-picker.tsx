"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Clock, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function DatetimePicker({
  value,
  onChange,
  placeholder = "Pick a date & time",
  className,
}: {
  value?: Date;
  onChange: (next?: Date) => void;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const hourScrollRef = React.useRef<HTMLDivElement>(null);
  const minuteScrollRef = React.useRef<HTMLDivElement>(null);

  const selectedHour = value ? value.getHours() : -1;
  const selectedMinute = value ? value.getMinutes() : -1;

  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const minutes = React.useMemo(() => Array.from({ length: 12 }, (_, i) => i * 5), []);

  function setTime(type: "hour" | "minute", val: number) {
    const base = value ? new Date(value) : new Date();
    if (type === "hour") base.setHours(val);
    else base.setMinutes(val);
    base.setSeconds(0, 0);
    onChange(base);
  }

  // scroll selected hour/minute into view when popover opens
  React.useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      if (hourScrollRef.current && selectedHour >= 0) {
        const el = hourScrollRef.current.querySelector(
          `[data-hour="${selectedHour}"]`
        ) as HTMLElement | null;
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      if (minuteScrollRef.current && selectedMinute >= 0) {
        const rounded = Math.round(selectedMinute / 5) * 5;
        const el = minuteScrollRef.current.querySelector(
          `[data-minute="${rounded}"]`
        ) as HTMLElement | null;
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [open, selectedHour, selectedMinute]);

  const label = value ? format(value, "MMM d, yyyy · h:mm a") : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-zinc-500 dark:text-zinc-400",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0 opacity-60" />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-auto p-0"
        align="start"
        sideOffset={4}
      >
        {/* ── Calendar ────────────────────────────────── */}
        <div className="p-3">
          <Calendar
            mode="single"
            selected={value}
            onSelect={(day) => {
              if (!day) return;
              const next = new Date(day);
              if (value) {
                next.setHours(value.getHours(), value.getMinutes(), 0, 0);
              }
              onChange(next);
            }}
            initialFocus
          />
        </div>

        {/* ── Time picker ─────────────────────────────── */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 px-3 py-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Select time
            </span>
          </div>

          <div className="flex gap-2">
            {/* Hours */}
            <div
              ref={hourScrollRef}
              className="flex-1 max-h-[140px] overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
              style={{ scrollbarWidth: "thin" }}
            >
              <div className="grid grid-cols-4 gap-0.5 p-1">
                {hours.map((h) => {
                  const isSelected = selectedHour === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      data-hour={h}
                      onClick={() => setTime("hour", h)}
                      className={cn(
                        "rounded-md px-1 py-1.5 text-xs font-medium transition-colors",
                        isSelected
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                      )}
                    >
                      {pad2(h)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Separator */}
            <div className="flex items-center text-zinc-400 font-bold text-lg select-none">:</div>

            {/* Minutes */}
            <div
              ref={minuteScrollRef}
              className="flex-1 max-h-[140px] overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
              style={{ scrollbarWidth: "thin" }}
            >
              <div className="grid grid-cols-3 gap-0.5 p-1">
                {minutes.map((m) => {
                  const isSelected =
                    selectedMinute >= 0 &&
                    Math.round(selectedMinute / 5) * 5 === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      data-minute={m}
                      onClick={() => setTime("minute", m)}
                      className={cn(
                        "rounded-md px-1 py-1.5 text-xs font-medium transition-colors",
                        isSelected
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                      )}
                    >
                      {pad2(m)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────── */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 px-3 py-2 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-zinc-500 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400"
            disabled={!value}
            onClick={() => {
              onChange(undefined);
              setOpen(false);
            }}
          >
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
