import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarMonthView } from "@/components/CalendarMonthView";
import { CalendarListView } from "@/components/CalendarListView";
import { EntryModal } from "@/components/EntryModal";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { Heart, Plus, Calendar as CalendarIcon, List, LogOut } from "lucide-react";
import type { CalendarEntryWithUser, InsertCalendarEntry } from "@shared/schema";

type ViewMode = "month" | "list";

export default function Home() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CalendarEntryWithUser | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<CalendarEntryWithUser | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, isAuthLoading, toast]);

  // Fetch all calendar entries
  const { data: entries = [], isLoading: isEntriesLoading } = useQuery<CalendarEntryWithUser[]>({
    queryKey: ["/api/entries"],
    enabled: !!user,
  });

  // Create entry mutation
  const createEntryMutation = useMutation({
    mutationFn: async (data: InsertCalendarEntry) => {
      return await apiRequest("POST", "/api/entries", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      setEntryModalOpen(false);
      setSelectedDate(undefined);
      toast({
        title: "Success",
        description: "Entry created successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create entry",
        variant: "destructive",
      });
    },
  });

  // Update entry mutation
  const updateEntryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertCalendarEntry }) => {
      return await apiRequest("PATCH", `/api/entries/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      setEntryModalOpen(false);
      setEditingEntry(null);
      toast({
        title: "Success",
        description: "Entry updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update entry",
        variant: "destructive",
      });
    },
  });

  // Delete entry mutation
  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/entries/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      setDeleteDialogOpen(false);
      setDeletingEntry(null);
      toast({
        title: "Success",
        description: "Entry deleted successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete entry",
        variant: "destructive",
      });
    },
  });

  const handleSubmitEntry = (data: InsertCalendarEntry) => {
    if (editingEntry) {
      updateEntryMutation.mutate({ id: editingEntry.id, data });
    } else {
      createEntryMutation.mutate(data);
    }
  };

  const handleEditEntry = (entry: CalendarEntryWithUser) => {
    setEditingEntry(entry);
    setEntryModalOpen(true);
  };

  const handleDeleteEntry = (entry: CalendarEntryWithUser) => {
    setDeletingEntry(entry);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingEntry) {
      deleteEntryMutation.mutate(deletingEntry.id);
    }
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setEntryModalOpen(true);
  };

  const handleCreateEntry = () => {
    setEditingEntry(null);
    setSelectedDate(undefined);
    setEntryModalOpen(true);
  };

  const getUserInitials = () => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold font-serif hidden sm:block">OurCalendar</h1>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
            <Button
              variant={viewMode === "month" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("month")}
              className="gap-2"
              data-testid="button-view-month"
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Month</span>
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="gap-2"
              data-testid="button-view-list"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </Button>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
                <Avatar className="w-9 h-9">
                  <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                  <AvatarFallback>{getUserInitials()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {isEntriesLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <>
            {viewMode === "month" && (
              <CalendarMonthView
                entries={entries}
                currentDate={currentDate}
                onDateChange={setCurrentDate}
                onDateClick={handleDateClick}
                onEntryClick={handleEditEntry}
              />
            )}
            {viewMode === "list" && (
              <CalendarListView
                entries={entries}
                onEditEntry={handleEditEntry}
                onDeleteEntry={handleDeleteEntry}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Action Button */}
      <Button
        size="icon"
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-xl"
        onClick={handleCreateEntry}
        data-testid="button-create-entry"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Entry Modal */}
      <EntryModal
        open={entryModalOpen}
        onOpenChange={(open) => {
          setEntryModalOpen(open);
          if (!open) {
            setEditingEntry(null);
            setSelectedDate(undefined);
          }
        }}
        onSubmit={handleSubmitEntry}
        editEntry={editingEntry}
        initialDate={selectedDate}
        isLoading={createEntryMutation.isPending || updateEntryMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        entry={deletingEntry}
        isLoading={deleteEntryMutation.isPending}
      />
    </div>
  );
}
