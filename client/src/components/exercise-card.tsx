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
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Working Weight
                  </label>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleWeightChange(weight - 5)}
                      className="w-10 h-10 bg-red-100 text-red-600 border-red-200 hover:bg-red-200"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="bg-white border-2 border-primary-200 rounded-lg px-4 py-2">
                      <span className="text-2xl font-bold text-gray-900">{weight}</span>
                      <span className="text-gray-500 ml-1">lbs</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleWeightChange(weight + 5)}
                      className="w-10 h-10 bg-green-100 text-green-600 border-green-200 hover:bg-green-200"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeightChange(weight - 5)}
                    className="bg-gray-200 text-gray-700 hover:bg-gray-300"
                  >
                    -5 lbs
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeightChange(exercise.lastWeight || weight)}
                    className="bg-primary-100 text-primary-700 hover:bg-primary-200"
                  >
                    Same as last
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeightChange(weight + 5)}
                    className="bg-gray-200 text-gray-700 hover:bg-gray-300"
                  >
                    +5 lbs
                  </Button>
                </div>
              </div>
              {exercise.lastWeight && (
                <div className="mt-3 text-sm text-gray-600">
                  Last workout: {exercise.lastWeight} lbs •{" "}
                  {weight > exercise.lastWeight ? (
                    <span className="text-green-600">+{weight - exercise.lastWeight} lbs increase</span>
                  ) : weight < exercise.lastWeight ? (
                    <span className="text-red-600">-{exercise.lastWeight - weight} lbs decrease</span>
                  ) : (
                    <span className="text-blue-600">Same weight</span>
                  )}
                </div>
              )}
            </div>

            {/* Sets Tracking */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-3 block">
                Set Progress
              </label>
              <div className="grid grid-cols-5 gap-3">
                {sets.map((reps, index) => (
                  <div key={index} className="text-center">
                    <div className="text-xs font-medium text-gray-600 mb-2">
                      Set {index + 1}
                    </div>
                    <div className={`border-2 rounded-lg p-3 ${getRepColor(reps, index, exercise.completed || false)}`}>
                      <Input
                        type="number"
                        min="0"
                        max="5"
                        value={reps}
                        onChange={(e) => handleSetChange(index, parseInt(e.target.value) || 0)}
                        className="w-12 text-center bg-transparent border-none font-bold text-lg p-0 h-auto focus:ring-0"
                      />
                      <div className="text-xs mt-1">reps</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm text-gray-600 text-center">
                Total: <span className="font-semibold">{totalReps}/25 reps</span> •{" "}
                {totalReps === 25 ? (
                  <span className="text-green-600">Perfect!</span>
                ) : totalReps >= 20 ? (
                  <span className="text-yellow-600">Great effort!</span>
                ) : totalReps >= 10 ? (
                  <span className="text-blue-600">Keep going!</span>
                ) : (
                  <span className="text-gray-600">Just started</span>
                )}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Notes
              </label>
              <Textarea
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Add notes about form, difficulty, etc."
                rows={2}
                className="resize-none"
              />
            </div>
          </>
        )}

        {getExerciseStatus() === "notStarted" && (
          <div className="text-center py-8 text-gray-400">
            <Play className="w-16 h-16 mx-auto mb-2" />
            <p className="text-sm">Click to start this exercise</p>
            <Button
              onClick={() => handleSetChange(0, 0)}
              className="mt-4"
              variant="outline"
            >
              Start Exercise
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
