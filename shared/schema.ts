import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  location: text("location"),
  completed: boolean("completed").default(false),
  duration: integer("duration"), // in minutes
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const exerciseTypes = pgTable("exercise_types", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  muscleGroup: text("muscle_group"),
  icon: text("icon"),
  color: text("color"),
  goalWeight: integer("goal_weight"),
});

export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workoutId: varchar("workout_id").notNull(),
  exerciseTypeId: varchar("exercise_type_id").notNull(),
  weight: integer("weight"), // in lbs
  lastWeight: integer("last_weight"), // previous workout weight
  sets: jsonb("sets").$type<number[]>().notNull().default([]), // array of reps per set
  completed: boolean("completed").default(false),
  notes: text("notes"),
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseTypeSchema = createInsertSchema(exerciseTypes);

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
});

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type InsertExerciseType = z.infer<typeof insertExerciseTypeSchema>;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;

export type Workout = typeof workouts.$inferSelect;
export type ExerciseType = typeof exerciseTypes.$inferSelect;
export type Exercise = typeof exercises.$inferSelect;

// Extended types for API responses
export type WorkoutWithExercises = Workout & {
  exercises: (Exercise & { exerciseType: ExerciseType })[];
};

export type WorkoutSummary = {
  totalWorkouts: number;
  completedExercises: number;
  inProgressExercises: number;
  remainingExercises: number;
  totalSets: number;
};
