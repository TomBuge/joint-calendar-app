import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CalendarEntryWithUser } from "@shared/schema";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths } from "date-fns";

interface CalendarMonthViewProps {
  entries: CalendarEntryWithUser[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onDateClick: (date: Date) => void;
  onEntryClick: (entry: CalendarEntryWithUser) => void;
}

export function CalendarMonthView({ entries, currentDate, onDateChange, onDateClick, onEntryClick }: CalendarMonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  // Get all days to display (including padding from prev/next month)
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - monthStart.getDay());
  
  const endDate = new Date(monthEnd);
  endDate.setDate(endDate.getDate() + (6 - monthEnd.getDay()));

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getEntriesForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return entries.filter(entry => entry.date === dateStr);
  };

  const goToPreviousMonth = () => {
    onDateChange(subMonths(currentDate, 1));
  };

  const goToNextMonth = () => {
    onDateChange(addMonths(currentDate, 1));
  };

  const goToToday = () => {
    onDateChange(new Date());
  };

  const getUserInitials = (user: { firstName?: string | null; lastName?: string | null; email?: string | null }) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  return (
    <div className="space-y-4">
      {/* Month Header */}
      <div className="flex items-center justify-between gap-4 py-4">
        <h2 className="text-2xl font-bold font-serif">
          {format(currentDate, "MMMM yyyy")}
        </h2>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToToday}
            data-testid="button-today"
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPreviousMonth}
            data-testid="button-prev-month"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={goToNextMonth}
            data-testid="button-next-month"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border rounded-lg overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b bg-muted/30">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, idx) => (
            <div
              key={day}
              className="p-2 text-center text-sm font-medium text-muted-foreground border-r last:border-r-0"
            >
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day[0]}</span>
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const dayEntries = getEntriesForDate(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isCurrentDay = isToday(day);
            
            return (
              <div
                key={day.toISOString()}
                className={`min-h-24 sm:min-h-32 border-r border-b last:border-r-0 p-2 hover-elevate cursor-pointer transition-colors ${
                  !isCurrentMonth ? "bg-muted/10" : ""
                } ${idx >= days.length - 7 ? "border-b-0" : ""}`}
                onClick={() => onDateClick(day)}
                data-testid={`calendar-cell-${format(day, "yyyy-MM-dd")}`}
              >
                {/* Date Number */}
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-sm ${
                      isCurrentDay
                        ? "w-6 h-6 flex items-center justify-center bg-primary text-primary-foreground rounded-full font-bold"
                        : isCurrentMonth
                        ? "font-medium"
                        : "text-muted-foreground"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {dayEntries.length > 0 && (
                    <Badge variant="secondary" className="h-5 text-xs px-1.5">
                      {dayEntries.length}
                    </Badge>
                  )}
                </div>

                {/* Entry Previews */}
                <div className="space-y-1">
                  {dayEntries.slice(0, 2).map(entry => (
                    <div
                      key={entry.id}
                      className="text-xs p-1.5 bg-card rounded border border-card-border hover-elevate cursor-pointer flex items-start gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEntryClick(entry);
                      }}
                      data-testid={`entry-preview-${entry.id}`}
                    >
                      <Avatar className="w-4 h-4 flex-shrink-0">
                        <AvatarImage src={entry.user.profileImageUrl || undefined} />
                        <AvatarFallback className="text-[8px]">
                          {getUserInitials(entry.user)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="line-clamp-1 flex-1">{entry.title}</span>
                    </div>
                  ))}
                  {dayEntries.length > 2 && (
                    <div className="text-xs text-muted-foreground pl-1.5">
                      +{dayEntries.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
