import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, Heart, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold font-serif">OurCalendar</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full space-y-8 text-center">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
                <Calendar className="w-12 h-12 text-primary" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
            </div>
          </div>

          {/* Text Content */}
          <div className="space-y-3">
            <h2 className="text-3xl font-bold font-serif">Welcome to OurCalendar</h2>
            <p className="text-muted-foreground text-base">
              A shared calendar for couples to plan together, remember special moments, and stay connected.
            </p>
          </div>

          {/* Features */}
          <Card className="p-6 space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Calendar & List Views</h3>
                <p className="text-sm text-muted-foreground">
                  View your shared entries in a beautiful monthly calendar or sorted list
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center flex-shrink-0">
                <Heart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Shared Entries</h3>
                <p className="text-sm text-muted-foreground">
                  Create, edit, and manage events together with your partner
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Always in Sync</h3>
                <p className="text-sm text-muted-foreground">
                  See who created each entry and keep your schedules aligned
                </p>
              </div>
            </div>
          </Card>

          {/* CTA */}
          <div className="pt-4">
            <Button 
              size="lg" 
              className="w-full"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Get Started
            </Button>
            <p className="text-sm text-muted-foreground mt-3">
              Sign in to access your shared calendar
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          Shared calendar for couples
        </div>
      </footer>
    </div>
  );
}
