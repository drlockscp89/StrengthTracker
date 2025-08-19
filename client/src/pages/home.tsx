import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { WorkoutWithExercises, WorkoutSummary as Summary } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import WorkoutHeader from "@/components/workout-header";
import WeeklySchedule from "@/components/weekly-schedule";
import ExerciseCard from "@/components/exercise-card";
import WorkoutSummaryComponent from "@/components/workout-summary";
import BottomNavigation from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, MapPin } from "lucide-react";

export default function Home() {
  const [currentDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [location, setLocation] = useState("Downtown Fitness");
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get or create today's workout
  const { data: workout, isLoading } = useQuery<WorkoutWithExercises>({
    queryKey: ["/api/workouts/date", currentDate],
    retry: false,
  });

  // Get workout summary
  const { data: summary } = useQuery<Summary>({
    queryKey: ["/api/workouts", workout?.id, "summary"],
    enabled: !!workout?.id,
  });

  // Create workout mutation
  const createWorkoutMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/workouts", {
        date: currentDate,
        location: location,
        completed: false,
        duration: null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/date", currentDate] });
      toast({
        title: "Workout created",
        description: "Your workout session has been started.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create workout. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update workout mutation
  const updateWorkoutMutation = useMutation({
    mutationFn: (data: { completed: boolean; duration?: number }) =>
      apiRequest("PATCH", `/api/workouts/${workout?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/date", currentDate] });
      toast({
        title: "Workout saved",
        description: "Your workout has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save workout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateWorkout = () => {
    createWorkoutMutation.mutate();
  };

  const handleSaveWorkout = () => {
    if (!workout) return;
    
    const completedExercises = workout.exercises.filter(ex => ex.completed).length;
    const isWorkoutComplete = completedExercises === workout.exercises.length;
    
    updateWorkoutMutation.mutate({
      completed: isWorkoutComplete,
      duration: 45, // You could track actual duration
    });
  };

  const handleShowHistory = () => {
    // Navigate to history page
    console.log("Show history");
  };

  const handleShowSettings = () => {
    // Navigate to settings page
    console.log("Show settings");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <WorkoutHeader onShowHistory={handleShowHistory} onShowSettings={handleShowSettings} />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-0">
      <WorkoutHeader onShowHistory={handleShowHistory} onShowSettings={handleShowSettings} />
      <WeeklySchedule />
      
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {!workout ? (
          // No workout exists for today - show create workout
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-primary-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl">💪</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Start Today's Workout
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Track all 8 exercises with 5 sets of 5 reps each
              </p>
              <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
                <h4 className="font-medium text-blue-900 mb-2">Today's Exercises:</h4>
                <div className="grid grid-cols-2 gap-1 text-sm text-blue-700">
                  <div>• Barbell Squats</div>
                  <div>• Barbell Deadlifts</div>
                  <div>• Bent Over Barbell Rows</div>
                  <div>• Barbell Overhead Press</div>
                  <div>• Barbell Flat Bench Press</div>
                  <div>• Weighted Pull-ups</div>
                  <div>• Weighted Dips</div>
                  <div>• Cable Pull Downs</div>
                </div>
              </div>
              
              <div className="flex flex-col md:flex-row items-center justify-center space-y-3 md:space-y-0 md:space-x-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="text-gray-400 w-4 h-4" />
                  <span className="text-sm text-gray-600">{format(new Date(), "MMMM d, yyyy")}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Gym location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-40"
                  />
                </div>
              </div>
              
              <Button
                onClick={handleCreateWorkout}
                disabled={createWorkoutMutation.isPending}
                size="lg"
                className="bg-primary-600 text-white hover:bg-primary-700"
              >
                {createWorkoutMutation.isPending ? "Creating..." : "Start Workout"}
              </Button>
            </div>
          </div>
        ) : (
          // Workout exists - show workout interface
          <>
            {/* Session Info */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Today's Workout Session</h3>
                  <p className="text-gray-600 text-sm">Complete 5 sets of 5 reps for each exercise</p>
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center space-y-3 md:space-y-0 md:space-x-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="text-gray-400 w-4 h-4" />
                    <span className="text-sm text-gray-600">{workout.date}</span>
                  </div>
                  {workout.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="text-gray-400 w-4 h-4" />
                      <span className="text-sm text-gray-600">{workout.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Exercise Cards */}
            <div className="space-y-6">
              {workout.exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  workoutId={workout.id}
                />
              ))}
            </div>

            {/* Workout Summary */}
            {summary && (
              <WorkoutSummaryComponent
                summary={summary}
                onSaveWorkout={handleSaveWorkout}
                duration={workout.duration || undefined}
              />
            )}
          </>
        )}
      </div>
      
      <BottomNavigation />
    </div>
  );
}
