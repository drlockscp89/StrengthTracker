import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSchema, insertExerciseSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Workouts
  app.get("/api/workouts", async (_req, res) => {
    try {
      const workouts = await storage.getAllWorkouts();
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workouts" });
    }
  });

  app.get("/api/workouts/:id", async (req, res) => {
    try {
      const workout = await storage.getWorkoutWithExercises(req.params.id);
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workout" });
    }
  });

  app.get("/api/workouts/date/:date", async (req, res) => {
    try {
      const workout = await storage.getWorkoutByDate(req.params.date);
      if (!workout) {
        return res.status(404).json({ message: "No workout found for this date" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workout" });
    }
  });

  app.post("/api/workouts", async (req, res) => {
    try {
      const data = insertWorkoutSchema.parse(req.body);
      const workout = await storage.createWorkout(data);
      
      // Create exercises for all exercise types
      const exerciseTypes = await storage.getAllExerciseTypes();
      for (const exerciseType of exerciseTypes) {
        await storage.createExercise({
          workoutId: workout.id,
          exerciseTypeId: exerciseType.id,
          weight: 0,
          lastWeight: 0,
          sets: [0, 0, 0, 0, 0],
          completed: false,
          notes: ""
        });
      }
      
      const workoutWithExercises = await storage.getWorkoutWithExercises(workout.id);
      res.status(201).json(workoutWithExercises);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create workout" });
    }
  });

  app.patch("/api/workouts/:id", async (req, res) => {
    try {
      const data = insertWorkoutSchema.partial().parse(req.body);
      const workout = await storage.updateWorkout(req.params.id, data);
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update workout" });
    }
  });

  // Exercises
  app.get("/api/exercises/:id", async (req, res) => {
    try {
      const exercise = await storage.getExercise(req.params.id);
      if (!exercise) {
        return res.status(404).json({ message: "Exercise not found" });
      }
      res.json(exercise);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exercise" });
    }
  });

  app.patch("/api/exercises/:id", async (req, res) => {
    try {
      const data = insertExerciseSchema.partial().parse(req.body);
      const exercise = await storage.updateExercise(req.params.id, data);
      if (!exercise) {
        return res.status(404).json({ message: "Exercise not found" });
      }
      res.json(exercise);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update exercise" });
    }
  });

  // Exercise Types
  app.get("/api/exercise-types", async (_req, res) => {
    try {
      const exerciseTypes = await storage.getAllExerciseTypes();
      res.json(exerciseTypes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exercise types" });
    }
  });

  app.patch("/api/exercise-types/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updatedExerciseType = await storage.updateExerciseType(id, req.body);
      if (!updatedExerciseType) {
        return res.status(404).json({ message: "Exercise type not found" });
      }
      res.json(updatedExerciseType);
    } catch (error) {
      res.status(500).json({ message: "Failed to update exercise type" });
    }
  });

  // Workout Summary
  app.get("/api/workouts/:id/summary", async (req, res) => {
    try {
      const summary = await storage.getWorkoutSummary(req.params.id);
      res.json(summary);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workout summary" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
