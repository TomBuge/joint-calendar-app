import {
  users,
  calendarEntries,
  type User,
  type CalendarEntry,
  type CalendarEntryWithUser,
  type InsertCalendarEntry,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations - Username/password authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: {
    username: string;
    passwordHash: string;
    firstName?: string | null;
    lastName?: string | null;
  }): Promise<User>;
  
  // Calendar entry operations
  getAllEntries(): Promise<CalendarEntryWithUser[]>;
  getEntryById(id: string): Promise<CalendarEntry | undefined>;
  createEntry(userId: string, entry: InsertCalendarEntry): Promise<CalendarEntry>;
  updateEntry(id: string, userId: string, entry: InsertCalendarEntry): Promise<CalendarEntry | undefined>;
  deleteEntry(id: string, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations - Username/password authentication
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: {
    username: string;
    passwordHash: string;
    firstName?: string | null;
    lastName?: string | null;
  }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Calendar entry operations
  async getAllEntries(): Promise<CalendarEntryWithUser[]> {
    const results = await db
      .select({
        entry: calendarEntries,
        user: users,
      })
      .from(calendarEntries)
      .innerJoin(users, eq(calendarEntries.userId, users.id))
      .orderBy(desc(calendarEntries.date));

    return results.map(({ entry, user }) => ({
      ...entry,
      user,
    }));
  }

  async getEntryById(id: string): Promise<CalendarEntry | undefined> {
    const [entry] = await db
      .select()
      .from(calendarEntries)
      .where(eq(calendarEntries.id, id));
    return entry;
  }

  async createEntry(userId: string, entryData: InsertCalendarEntry): Promise<CalendarEntry> {
    const [entry] = await db
      .insert(calendarEntries)
      .values({
        ...entryData,
        userId,
      })
      .returning();
    return entry;
  }

  async updateEntry(id: string, userId: string, entryData: InsertCalendarEntry): Promise<CalendarEntry | undefined> {
    const [entry] = await db
      .update(calendarEntries)
      .set({
        ...entryData,
        updatedAt: new Date(),
      })
      .where(and(eq(calendarEntries.id, id), eq(calendarEntries.userId, userId)))
      .returning();
    return entry;
  }

  async deleteEntry(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(calendarEntries)
      .where(and(eq(calendarEntries.id, id), eq(calendarEntries.userId, userId)))
      .returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
