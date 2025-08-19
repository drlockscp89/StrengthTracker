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
}

export default function ExerciseCard({ exercise, workoutId }: ExerciseCardProps) {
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
    <div className="bg-white rounded-xl shadow-sm exercise-card hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
              <span className="text-xl">🏋️</span>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900">
                {exercise.exerciseType.name}
              </h4>
              <p className="text-sm text-gray-500">
                {exercise.exerciseType.description} • 5 sets × 5 reps
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusBadge()}
          </div>
        </div>

        {getExerciseStatus() !== "notStarted" && (
          <>
            {/* Weight Controls */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <label className="text-sm font-medium text-gray-700 mb-3 block">
                Working Weight
              </label>
              <div className="text-center mb-4">
                <div className="bg-white border-2 border-primary-200 rounded-lg px-6 py-3 inline-block">
                  <span className="text-3xl font-bold text-gray-900">{weight}</span>
                  <span className="text-gray-500 ml-2 text-lg">lbs</span>
                </div>
              </div>
              <div className="flex justify-center space-x-3 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWeightChange(weight - 5)}
                  className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                >
                  -5 lbs
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWeightChange(exercise.lastWeight || weight)}
                  className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                  disabled={!exercise.lastWeight}
                >
                  Same as last
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWeightChange(weight + 5)}
                  className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                >
                  +5 lbs
                </Button>
              </div>
              {exercise.lastWeight && exercise.lastWeight > 0 && (
                <div className="text-center text-sm text-gray-600">
                  Last workout: <span className="font-medium">{exercise.lastWeight} lbs</span>
                  {weight !== exercise.lastWeight && (
                    <span className="ml-2">
                      {weight > exercise.lastWeight ? (
                        <span className="text-green-600">↗ +{weight - exercise.lastWeight} lbs</span>
                      ) : (
                        <span className="text-red-600">↘ -{exercise.lastWeight - weight} lbs</span>
                      )}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Sets Tracking */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-3 block">
                Reps Per Set (Target: 5 reps each)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {sets.map((reps, index) => (
                  <div key={index} className="text-center">
                    <div className="text-xs font-medium text-gray-600 mb-2">
                      Set {index + 1}
                    </div>
                    <div className={`border-2 rounded-lg p-4 transition-colors ${getRepColor(reps, index, exercise.completed || false)}`}>
                      <div className="flex flex-col items-center space-y-2">
                        <button
                          onClick={() => handleSetChange(index, Math.min(reps + 1, 5))}
                          className="w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded text-xs font-bold"
                          disabled={reps >= 5}
                        >
                          +
                        </button>
                        <span className="text-2xl font-bold">{reps}</span>
                        <button
                          onClick={() => handleSetChange(index, Math.max(reps - 1, 0))}
                          className="w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded text-xs font-bold"
                          disabled={reps <= 0}
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <div className="text-lg font-semibold text-gray-900">
                  Total: {totalReps}/25 reps
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {totalReps === 25 ? (
                    <span className="text-green-600 font-medium">✓ Perfect workout!</span>
                  ) : totalReps >= 20 ? (
                    <span className="text-yellow-600 font-medium">Great effort!</span>
                  ) : totalReps >= 10 ? (
                    <span className="text-blue-600 font-medium">Keep going!</span>
                  ) : totalReps > 0 ? (
                    <span className="text-blue-600 font-medium">Good start!</span>
                  ) : (
                    <span className="text-gray-500">Ready to begin</span>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Notes (Optional)
              </label>
              <Textarea
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="How did it feel? Any form notes or observations..."
                rows={2}
                className="resize-none"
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
