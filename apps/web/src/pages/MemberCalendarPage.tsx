import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { useQuery } from "@tanstack/react-query";
import type { MemberEventView } from "@scheduler/shared";
import { Modal } from "@/components/ui/modal";
import { fetchMyEvents } from "@/lib/eventsApi";
import { categoryCssColor } from "@/lib/eventStyle";

/** Read-only calendar for regular users: no creating, dragging or editing. */
export function MemberCalendarPage() {
  const [range, setRange] = useState<{ start: Date; end: Date } | null>(null);
  const [selected, setSelected] = useState<MemberEventView | null>(null);

  const { data: events = [], isError } = useQuery({
    queryKey: ["my-events", range?.start.toISOString(), range?.end.toISOString()],
    queryFn: () => fetchMyEvents(range!.start, range!.end),
    enabled: Boolean(range),
  });

  const color = categoryCssColor("meeting");

  return (
    <div className="flex h-full flex-col px-6 py-6">
      <h1 className="text-2xl font-semibold">Calendar</h1>
      <p className="mb-4 mt-1 text-sm text-muted-foreground">
        Your approved meetings and meetings on your projects. Click one for details.
      </p>

      {isError && <p className="mb-3 text-sm text-red-600">Could not load your meetings.</p>}

      <div className="rounded-lg border border-border bg-card p-3">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }}
          height={650}
          nowIndicator
          scrollTime="08:00:00"
          events={events.map((e) => ({
            id: e.id,
            title: e.title,
            start: e.start,
            end: e.end,
            backgroundColor: color,
            borderColor: color,
          }))}
          datesSet={(arg) => setRange({ start: arg.start, end: arg.end })}
          eventClick={(arg) => setSelected(events.find((e) => e.id === arg.event.id) ?? null)}
        />
      </div>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div className="flex flex-col gap-2 text-sm">
            <p>
              {new Date(selected.start).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })} to{" "}
              {new Date(selected.end).toLocaleTimeString(undefined, { timeStyle: "short" })}
            </p>
            {selected.projectName && <p className="text-muted-foreground">Project: {selected.projectName}</p>}
            {selected.location && <p className="text-muted-foreground">Location: {selected.location}</p>}
            {selected.description && <p className="whitespace-pre-wrap">{selected.description}</p>}
            {selected.meetUrl && (
              <a href={selected.meetUrl} target="_blank" rel="noreferrer" className="underline">
                Join link
              </a>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
