import { pgTable, text, serial, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  firstName: true,
  lastName: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Claims model
export const claims = pgTable("claims", {
  id: serial("id").primaryKey(),
  userId: serial("user_id").notNull(),
  caseNumber: text("case_number").notNull().unique(),
  status: text("status").notNull().default("Neu"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  accidentDate: text("accident_date").notNull(),
  accidentLocation: text("accident_location").notNull(),
  accidentDescription: text("accident_description"),
  userRole: text("user_role").notNull(),
  opponentVehicle: text("opponent_vehicle").notNull(),
  vehicleCount: text("vehicle_count").notNull(),
  ownInsurance: text("own_insurance"),
  ownPolicyNumber: text("own_policy_number"),
  opponentInsurance: text("opponent_insurance"),
  policeReport: text("police_report").notNull(),
  damageTypes: json("damage_types").notNull().$type<string[]>(),
  damageEstimate: text("damage_estimate").notNull(),
  injuries: text("injuries").notNull(),
  injuryTypes: json("injury_types").$type<string[]>(),
  treatment: text("treatment"),
  hasLawyer: text("has_lawyer").default("no"),
  evaluationResult: json("evaluation_result").notNull(),
  events: json("events").notNull().$type<{ title: string; date: string; description: string }[]>(),
});

export const insertClaimSchema = createInsertSchema(claims).omit({
  id: true,
  caseNumber: true,
  status: true,
  lastUpdated: true,
  events: true,
  hasLawyer: true,
  evaluationResult: true
});

// Schema for updating claims
export const updateClaimSchema = createInsertSchema(claims).omit({
  id: true,
  caseNumber: true,
  userId: true,
  lastUpdated: true,
  events: true,
  evaluationResult: true
});

export type InsertClaim = z.infer<typeof insertClaimSchema>;
export type UpdateClaim = z.infer<typeof updateClaimSchema>;
export type Claim = typeof claims.$inferSelect;
