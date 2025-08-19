import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Exercise, ExerciseType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EXERCISE_COLORS, getRepColor } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Minus, Plus, Check, Play, Clock } from "lucide-react";

interface ExerciseCardProps {
  exercise: Exercise & { exerciseType: ExerciseType };
  workoutId: string;
  previousWorkout?: Exercise | null;
}

export default function ExerciseCard({ exercise, workoutId, previousWorkout }: ExerciseCardProps) {
  const [weight, setWeight] = useState(exercise.weight || 0);
  const [sets, setSets] = useState<number[]>(exercise.sets || [0, 0, 0, 0, 0]);
  const [notes, setNotes] = useState(exercise.notes || "");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateExerciseMutation = useMutation({
    mutationFn: (data: Partial<Exercise>) =>
      apiRequest("PATCH", `/api/exercises/${exercise.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts", workoutId] });
      toast({
        title: "Exercise updated",
        description: "Your progress has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update exercise. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleWeightChange = (newWeight: number) => {
    if (newWeight < 0) return;
    setWeight(newWeight);
    updateExerciseMutation.mutate({ 
      weight: newWeight,
      lastWeight: exercise.weight || 0
    });
  };

  const handleSetChange = (setIndex: number, reps: number) => {
    if (reps < 0 || reps > 5) return;
    const newSets = [...sets];
    newSets[setIndex] = reps;
    setSets(newSets);
    
    const isCompleted = newSets.every(r => r >= 5);
    updateExerciseMutation.mutate({ 
      sets: newSets,
      completed: isCompleted
    });
  };

  const handleNotesChange = (newNotes: string) => {
    setNotes(newNotes);
    updateExerciseMutation.mutate({ notes: newNotes });
  };

  const getExerciseStatus = () => {
    const totalReps = sets.reduce((sum, reps) => sum + reps, 0);
    if (exercise.completed || sets.every(r => r >= 5)) return "completed";
    if (totalReps > 0) return "inProgress";
    return "notStarted";
  };

  const getStatusBadge = () => {
    const status = getExerciseStatus();
    switch (status) {
      case "completed":
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            <Check className="w-4 h-4 inline mr-1" />
            Completed
          </span>
        );
      case "inProgress":
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <Play className="w-4 h-4 inline mr-1" />
            In Progress
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
            <Clock className="w-4 h-4 inline mr-1" />
            Not Started
          </span>
        );
    }
  };

  const totalReps = sets.reduce((sum, reps) => sum + reps, 0);
  const colorClass = EXERCISE_COLORS[exercise.exerciseType.color as keyof typeof EXERCISE_COLORS] || "bg-gray-100 text-gray-600";

  return (
    <div className="bg-white rounded-lg shadow-sm border exercise-card hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
              <span className="text-lg">🏋️</span>
            </div>
            <div>
              <h4 className="text-base font-semibold text-gray-900">
                {exercise.exerciseType.name}
              </h4>
              <p className="text-xs text-gray-500">
                5 sets × 5 reps
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusBadge()}
          </div>
        </div>

        {/* Previous Workout Reference & Goal Progress */}
        <div className="space-y-2 mb-4">
          {previousWorkout && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-700 font-medium">Last workout:</span>
                <div className="flex items-center space-x-4">
                  <span className="text-blue-900">
                    <strong>{previousWorkout.weight || 0} lbs</strong>
                  </span>
                  <span className="text-blue-700">
                    {previousWorkout.sets.reduce((sum, reps) => sum + reps, 0)}/25 reps
                  </span>
                  {previousWorkout.completed && (
                    <span className="text-green-600 text-xs">✓ Completed</span>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Goal Progress */}
          {exercise.exerciseType.goalWeight && exercise.exerciseType.goalWeight > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-amber-700 font-medium">Goal progress:</span>
                <div className="flex items-center space-x-2">
                  {weight >= exercise.exerciseType.goalWeight ? (
                    <span className="text-green-600 font-medium">🎯 Goal reached!</span>
                  ) : (
                    <>
                      <span className="text-amber-900">
                        <strong>{exercise.exerciseType.goalWeight - weight} lbs</strong> to reach <strong>{exercise.exerciseType.goalWeight} lbs</strong>
                      </span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-amber-500 h-2 rounded-full transition-all"
                          style={{width: `${Math.min((weight / exercise.exerciseType.goalWeight) * 100, 100)}%`}}
                        ></div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {getExerciseStatus() !== "notStarted" && (
          <>
            {/* Weight Controls */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <label className="text-sm font-medium text-gray-700 mb-3 block">
                Working Weight
              </label>
              <div className="text-center mb-4">
                <div className="bg-white border-2 border-primary-200 rounded-lg px-6 py-3 inline-block">
                  <span className="text-3xl font-bold text-gray-900">{weight}</span>
                  <span className="text-gray-500 ml-2 text-lg">lbs</span>
                </div>
              </div>
              <div className="flex justify-center space-x-2 mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWeightChange(weight - 5)}
                  className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 text-xs px-2"
                >
                  -5
                </Button>
                {previousWorkout && previousWorkout.weight && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeightChange(previousWorkout.weight || weight)}
                    className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 text-xs px-2"
                  >
                    Same
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWeightChange(weight + 5)}
                  className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100 text-xs px-2"
                >
                  +5
                </Button>
              </div>
              {previousWorkout && previousWorkout.weight && previousWorkout.weight > 0 && weight !== previousWorkout.weight && (
                <div className="text-center text-xs text-gray-600">
                  {weight > previousWorkout.weight ? (
                    <span className="text-green-600">↗ +{weight - previousWorkout.weight} lbs progression</span>
                  ) : (
                    <span className="text-red-600">↘ -{previousWorkout.weight - weight} lbs lighter</span>
                  )}
                </div>
              )}
            </div>

            {/* Sets Tracking */}
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Sets & Reps
              </label>
              <div className="flex items-center justify-between">
                {sets.map((reps, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div className="text-xs text-gray-500 mb-1">Set {index + 1}</div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleSetChange(index, Math.max(reps - 1, 0))}
                        className="w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded text-sm font-bold flex items-center justify-center"
                        disabled={reps <= 0}
                      >
                        -
                      </button>
                      <div className={`w-10 h-10 rounded border-2 flex items-center justify-center font-bold ${getRepColor(reps, index, exercise.completed || false)}`}>
                        {reps}
                      </div>
                      <button
                        onClick={() => handleSetChange(index, Math.min(reps + 1, 5))}
                        className="w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded text-sm font-bold flex items-center justify-center"
                        disabled={reps >= 5}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-center text-sm">
                <span className="font-medium text-gray-900">Total: {totalReps}/25 reps</span>
                {totalReps === 25 && <span className="text-green-600 ml-2">✓ Complete!</span>}
              </div>
            </div>

            {/* Notes */}
            <div>
              <Input
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Notes (optional)"
                className="text-sm"
              />
            </div>
          </>
        )}

        {getExerciseStatus() === "notStarted" && (
          <div className="text-center py-8 text-gray-400">
            <Play className="w-16 h-16 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">Ready to start?</p>
            <p className="text-sm text-gray-500 mb-4">Begin tracking your 5x5 sets</p>
            <Button
              onClick={() => {
                setWeight(45); // Start with 45lbs (empty barbell)
                handleSetChange(0, 0);
              }}
              className="mt-2 bg-primary-600 hover:bg-primary-700"
              size="lg"
            >
              Start Exercise
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
