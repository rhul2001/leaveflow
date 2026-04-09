import { useState } from "react";
import { useGetLeaveCalendar, getGetLeaveCalendarQueryKey } from "@workspace/api-client-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";

const LEAVE_TYPE_COLORS: Record<string, string> = {
  vacation: "bg-blue-100 text-blue-800 border-blue-200",
  sick: "bg-rose-100 text-rose-800 border-rose-200",
  personal: "bg-purple-100 text-purple-800 border-purple-200",
  maternity: "bg-pink-100 text-pink-800 border-pink-200",
  paternity: "bg-indigo-100 text-indigo-800 border-indigo-200",
  unpaid: "bg-gray-100 text-gray-800 border-gray-200",
  other: "bg-amber-100 text-amber-800 border-amber-200",
};

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const startDate = format(startOfMonth(currentDate), "yyyy-MM-dd");
  const endDate = format(endOfMonth(currentDate), "yyyy-MM-dd");

  const params = { startDate, endDate };
  const { data: calendarEntries, isLoading } = useGetLeaveCalendar(params, {
    query: { queryKey: getGetLeaveCalendarQueryKey(params) },
  });

  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) });
  const firstDayOfWeek = getDay(startOfMonth(currentDate));

  const getEntriesForDay = (day: Date) => {
    return calendarEntries?.filter((entry) => {
      const start = new Date(entry.startDate + "T00:00:00");
      const end = new Date(entry.endDate + "T00:00:00");
      return day >= start && day <= end;
    }) || [];
  };

  const legend = Object.entries(LEAVE_TYPE_COLORS).map(([type, color]) => ({ type, color }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Team Calendar</h1>
        <p className="text-muted-foreground">See who is on leave and when.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {legend.map(({ type, color }) => (
          <span key={type} className={`text-xs px-2 py-1 rounded border capitalize font-medium ${color}`}>
            {type}
          </span>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xl">{format(currentDate, "MMMM yyyy")}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} data-testid="button-prev-month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())} data-testid="button-today">
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} data-testid="button-next-month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-96 w-full rounded-lg" />
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="rounded-lg bg-muted/20 h-24" />
                  ))}
                  {days.map((day) => {
                    const entries = getEntriesForDay(day);
                    const isToday = isSameDay(day, new Date());
                    return (
                      <div
                        key={day.toISOString()}
                        className={`rounded-lg border p-1 h-24 overflow-hidden transition-colors ${
                          isToday ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/20"
                        }`}
                        data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        <div className={`text-xs font-semibold mb-1 ${isToday ? "text-primary" : "text-foreground"}`}>
                          {format(day, "d")}
                        </div>
                        <div className="space-y-0.5 overflow-hidden">
                          {entries.slice(0, 2).map((entry) => (
                            <div
                              key={entry.id}
                              className={`text-xs px-1 rounded truncate border ${LEAVE_TYPE_COLORS[entry.leaveType] || "bg-gray-100 text-gray-800"}`}
                              title={`${entry.employeeName} - ${entry.leaveType}`}
                            >
                              {entry.employeeName?.split(" ")[0]}
                            </div>
                          ))}
                          {entries.length > 2 && (
                            <div className="text-xs text-muted-foreground px-1">+{entries.length - 2} more</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
