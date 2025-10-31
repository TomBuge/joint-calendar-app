import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Calendar } from "lucide-react";
import type { CalendarEntryWithUser, User } from "@shared/schema";
import { format, parseISO } from "date-fns";

interface CalendarListViewProps {
  entries: CalendarEntryWithUser[];
  currentUser?: User;
  onEditEntry: (entry: CalendarEntryWithUser) => void;
  onDeleteEntry: (entry: CalendarEntryWithUser) => void;
}

export function CalendarListView({ entries, currentUser, onEditEntry, onDeleteEntry }: CalendarListViewProps) {
  const getUserInitials = (user: { firstName?: string | null; lastName?: string | null; username?: string | null }) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = (user: { firstName?: string | null; lastName?: string | null; username?: string | null }) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }
    return user.username || "Unknown User";
  };

  // Sort entries by date (newest first)
  const sortedEntries = [...entries].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  if (sortedEntries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
          <Calendar className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No entries yet</h3>
        <p className="text-muted-foreground max-w-sm">
          Create your first shared memory by clicking the + button
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold font-serif py-4">All Entries</h2>
      
      <div className="space-y-4">
        {sortedEntries.map((entry) => {
          const entryDate = parseISO(entry.date);
          
          return (
            <Card
              key={entry.id}
              className="p-6 border-l-4"
              style={{ borderLeftColor: "hsl(var(--primary))" }}
              data-testid={`entry-card-${entry.id}`}
            >
              <div className="space-y-4">
                {/* Header with Date Badge */}
                <div className="flex items-start justify-between gap-4">
                  <Badge variant="secondary" className="flex-shrink-0">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    {format(entryDate, "MMM d, yyyy")}
                  </Badge>
                  
                  {currentUser && currentUser.id === entry.userId && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEditEntry(entry)}
                        data-testid={`button-edit-${entry.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeleteEntry(entry)}
                        data-testid={`button-delete-${entry.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Entry Title */}
                <h3 className="text-lg font-medium font-serif" data-testid={`entry-title-${entry.id}`}>
                  {entry.title}
                </h3>

                {/* Entry Body */}
                {entry.body && (
                  <p className="text-base text-foreground/70 whitespace-pre-wrap line-clamp-3" data-testid={`entry-body-${entry.id}`}>
                    {entry.body}
                  </p>
                )}

                {/* Meta Row with User */}
                <div className="flex items-center gap-2 pt-2 border-t">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">
                      {getUserInitials(entry.user)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-muted-foreground" data-testid={`entry-user-${entry.id}`}>
                    {getUserDisplayName(entry.user)}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
