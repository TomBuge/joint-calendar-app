import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Calendar } from "lucide-react";
import { insertCalendarEntrySchema, type InsertCalendarEntry, type CalendarEntryWithUser } from "@shared/schema";
import { format } from "date-fns";

interface EntryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: InsertCalendarEntry) => void;
  editEntry?: CalendarEntryWithUser | null;
  initialDate?: Date;
  isLoading?: boolean;
}

export function EntryModal({ open, onOpenChange, onSubmit, editEntry, initialDate, isLoading }: EntryModalProps) {
  const form = useForm<InsertCalendarEntry>({
    resolver: zodResolver(insertCalendarEntrySchema),
    defaultValues: {
      title: "",
      body: "",
      date: initialDate ? format(initialDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
    },
  });

  // Reset form when modal opens/closes or editEntry changes
  useEffect(() => {
    if (open) {
      if (editEntry) {
        form.reset({
          title: editEntry.title,
          body: editEntry.body,
          date: editEntry.date,
        });
      } else {
        form.reset({
          title: "",
          body: "",
          date: initialDate ? format(initialDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        });
      }
    }
  }, [open, editEntry, initialDate, form]);

  const handleSubmit = (data: InsertCalendarEntry) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="entry-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">
            {editEntry ? "Edit Entry" : "Create Entry"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Title Field */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter a title..."
                      className="text-lg"
                      autoFocus
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date Field */}
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        {...field}
                        type="date"
                        className="pl-10"
                        data-testid="input-date"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Body Field */}
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Add details about this entry..."
                      className="min-h-48 resize-vertical"
                      data-testid="input-body"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-4 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                data-testid="button-save"
              >
                {isLoading ? "Saving..." : editEntry ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
