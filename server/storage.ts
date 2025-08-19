import { type Workout, type Exercise, type ExerciseType, type InsertWorkout, type InsertExercise, type InsertExerciseType, type WorkoutWithExercises, type WorkoutSummary } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Workouts
  getWorkout(id: string): Promise<Workout | undefined>;
  getWorkoutWithExercises(id: string): Promise<WorkoutWithExercises | undefined>;
  getWorkoutByDate(date: string): Promise<WorkoutWithExercises | undefined>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  updateWorkout(id: string, workout: Partial<InsertWorkout>): Promise<Workout | undefined>;
  getAllWorkouts(): Promise<WorkoutWithExercises[]>;
  
  // Exercises
  getExercise(id: string): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise | undefined>;
  getExercisesByWorkoutId(workoutId: string): Promise<(Exercise & { exerciseType: ExerciseType })[]>;
  
  // Exercise Types
  getExerciseType(id: string): Promise<ExerciseType | undefined>;
  getAllExerciseTypes(): Promise<ExerciseType[]>;
  createExerciseType(exerciseType: InsertExerciseType): Promise<ExerciseType>;
  updateExerciseType(id: string, exerciseType: Partial<ExerciseType>): Promise<ExerciseType | undefined>;
  
  // Summary
  getWorkoutSummary(workoutId: string): Promise<WorkoutSummary>;
}

export class MemStorage implements IStorage {
  private workouts: Map<string, Workout>;
  private exercises: Map<string, Exercise>;
  private exerciseTypes: Map<string, ExerciseType>;

  constructor() {
    this.workouts = new Map();
    this.exercises = new Map();
    this.exerciseTypes = new Map();
    
    // Initialize default exercise types
    this.initializeExerciseTypes();
  }

  private initializeExerciseTypes() {
    const defaultExercises: ExerciseType[] = [
      { id: "barbell-squats", name: "Barbell Squats", description: "Compound movement", muscleGroup: "Legs", icon: "weight-hanging", color: "primary", goalWeight: null },
      { id: "barbell-deadlifts", name: "Barbell Deadlifts", description: "Compound movement", muscleGroup: "Back", icon: "dumbbell", color: "red", goalWeight: null },
      { id: "bent-over-rows", name: "Bent Over Barbell Rows", description: "Back", muscleGroup: "Back", icon: "arrows-alt-h", color: "purple", goalWeight: null },
      { id: "overhead-press", name: "Barbell Overhead Press", description: "Shoulders", muscleGroup: "Shoulders", icon: "arrow-up", color: "orange", goalWeight: null },
      { id: "bench-press", name: "Barbell Flat Bench Press", description: "Chest", muscleGroup: "Chest", icon: "minus", color: "green", goalWeight: null },
      { id: "weighted-pullups", name: "Weighted Pull-ups", description: "Back/Arms", muscleGroup: "Back", icon: "arrows-alt-v", color: "blue", goalWeight: null },
      { id: "weighted-dips", name: "Weighted Dips", description: "Chest/Arms", muscleGroup: "Chest", icon: "arrow-down", color: "indigo", goalWeight: null },
      { id: "cable-pulldowns", name: "Cable Pull Downs", description: "Back", muscleGroup: "Back", icon: "grip-lines", color: "teal", goalWeight: null }
    ];

    defaultExercises.forEach(exercise => {
      this.exerciseTypes.set(exercise.id, exercise);
    });
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async getWorkoutWithExercises(id: string): Promise<WorkoutWithExercises | undefined> {
    const workout = this.workouts.get(id);
    if (!workout) return undefined;

    const exercises = await this.getExercisesByWorkoutId(id);
    return { ...workout, exercises };
  }

  async getWorkoutByDate(date: string): Promise<WorkoutWithExercises | undefined> {
    const workout = Array.from(this.workouts.values()).find(w => w.date === date);
    if (!workout) return undefined;

    const exercises = await this.getExercisesByWorkoutId(workout.id);
    return { ...workout, exercises };
  }

  async createWorkout(insertWorkout: InsertWorkout): Promise<Workout> {
    const id = randomUUID();
    const workout: Workout = { 
      ...insertWorkout, 
      id,
      duration: insertWorkout.duration || null,
      location: insertWorkout.location || null,
      completed: insertWorkout.completed || false,
      createdAt: new Date() 
    };
    this.workouts.set(id, workout);
    return workout;
  }

  async updateWorkout(id: string, update: Partial<InsertWorkout>): Promise<Workout | undefined> {
    const workout = this.workouts.get(id);
    if (!workout) return undefined;

    const updated = { ...workout, ...update };
    this.workouts.set(id, updated);
    return updated;
  }

  async getAllWorkouts(): Promise<WorkoutWithExercises[]> {
    const workouts = Array.from(this.workouts.values());
    const result: WorkoutWithExercises[] = [];

    for (const workout of workouts) {
      const exercises = await this.getExercisesByWorkoutId(workout.id);
      result.push({ ...workout, exercises });
    }

    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    return this.exercises.get(id);
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const exercise: Exercise = { 
      ...insertExercise, 
      id,
      weight: insertExercise.weight || null,
      lastWeight: insertExercise.lastWeight || null,
      completed: insertExercise.completed || false,
      notes: insertExercise.notes || null,
      sets: Array.isArray(insertExercise.sets) ? insertExercise.sets as number[] : []
    };
    this.exercises.set(id, exercise);
    return exercise;
  }

  async updateExercise(id: string, update: Partial<InsertExercise>): Promise<Exercise | undefined> {
    const exercise = this.exercises.get(id);
    if (!exercise) return undefined;

    const updated: Exercise = { 
      ...exercise, 
      ...update,
      sets: Array.isArray(update.sets) ? update.sets as number[] : exercise.sets
    };
    this.exercises.set(id, updated);
    return updated;
  }

  async getExercisesByWorkoutId(workoutId: string): Promise<(Exercise & { exerciseType: ExerciseType })[]> {
    const exercises = Array.from(this.exercises.values())
      .filter(ex => ex.workoutId === workoutId);

    const result: (Exercise & { exerciseType: ExerciseType })[] = [];
    
    for (const exercise of exercises) {
      const exerciseType = this.exerciseTypes.get(exercise.exerciseTypeId);
      if (exerciseType) {
        result.push({ ...exercise, exerciseType });
      }
    }

    return result;
  }

  async getExerciseType(id: string): Promise<ExerciseType | undefined> {
    return this.exerciseTypes.get(id);
  }

  async getAllExerciseTypes(): Promise<ExerciseType[]> {
    return Array.from(this.exerciseTypes.values());
  }

  async createExerciseType(exerciseType: InsertExerciseType): Promise<ExerciseType> {
    const fullExerciseType: ExerciseType = {
      ...exerciseType,
      description: exerciseType.description || null,
      muscleGroup: exerciseType.muscleGroup || null,
      icon: exerciseType.icon || null,
      color: exerciseType.color || null,
      goalWeight: exerciseType.goalWeight ?? null
    };
    this.exerciseTypes.set(exerciseType.id, fullExerciseType);
    return fullExerciseType;
  }

  async updateExerciseType(id: string, update: Partial<ExerciseType>): Promise<ExerciseType | undefined> {
    const exerciseType = this.exerciseTypes.get(id);
    if (!exerciseType) return undefined;

    const updated: ExerciseType = { ...exerciseType, ...update };
    this.exerciseTypes.set(id, updated);
    return updated;
  }

  async getWorkoutSummary(workoutId: string): Promise<WorkoutSummary> {
    const exercises = Array.from(this.exercises.values())
      .filter(ex => ex.workoutId === workoutId);

    const totalWorkouts = this.workouts.size;
    const completedExercises = exercises.filter(ex => ex.completed).length;
    const inProgressExercises = exercises.filter(ex => !ex.completed && ex.sets.some(reps => reps > 0)).length;
    const remainingExercises = exercises.filter(ex => !ex.completed && ex.sets.every(reps => reps === 0)).length;
    const totalSets = exercises.length * 5; // 5x5 workout

    return {
      totalWorkouts,
      completedExercises,
      inProgressExercises,
      remainingExercises,
      totalSets
    };
  }
}

export const storage = new MemStorage();
