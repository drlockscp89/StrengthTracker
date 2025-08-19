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
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [location, setLocation] = useState("Downtown Fitness");
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get or create selected day's workout
  const { data: workout, isLoading } = useQuery<WorkoutWithExercises>({
    queryKey: ["/api/workouts/date", selectedDate],
    retry: false,
  });

  // Get all workouts for progression tracking
  const { data: allWorkouts } = useQuery<WorkoutWithExercises[]>({
    queryKey: ["/api/workouts"],
  });

  // Get workout summary
  const { data: summary } = useQuery<Summary>({
    queryKey: ["/api/workouts", workout?.id, "summary"],
    enabled: !!workout?.id,
  });

  // Function to get previous workout for an exercise
  const getPreviousExercise = (exerciseTypeId: string) => {
    if (!allWorkouts || allWorkouts.length <= 1) return null;
    
    // Sort workouts by date (most recent first) and exclude selected date's workout
    const sortedWorkouts = allWorkouts
      .filter(w => w.date !== selectedDate)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Find the most recent workout that has this exercise
    for (const prevWorkout of sortedWorkouts) {
      const prevExercise = prevWorkout.exercises.find(ex => ex.exerciseTypeId === exerciseTypeId);
      if (prevExercise && ((prevExercise.weight || 0) > 0 || prevExercise.sets.some(s => s > 0))) {
        return prevExercise;
      }
    }
    return null;
  };

  // Create workout mutation
  const createWorkoutMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/workouts", {
        date: selectedDate,
        location: location,
        completed: false,
        duration: null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/date", selectedDate] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/date", selectedDate] });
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
      <WeeklySchedule 
        selectedDate={selectedDate}
        onDateSelect={setSelectedDate}
      />
      
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {!workout ? (
          // No workout exists for today - show create workout
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="text-center py-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Start Workout for {format(new Date(selectedDate), "EEEE")}
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Select exercises to track for your 5x5 strength training
              </p>
              
              <div className="flex flex-col md:flex-row items-center justify-center space-y-3 md:space-y-0 md:space-x-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="text-gray-400 w-4 h-4" />
                  <span className="text-sm text-gray-600">{format(new Date(selectedDate), "MMMM d, yyyy")}</span>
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
          // Workout exists - show exercise list
          <>
            {/* Session Info */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{format(new Date(selectedDate), "EEEE")}'s Exercises</h3>
                  <p className="text-gray-600 text-sm">5 sets × 5 reps each</p>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{workout.date}</span>
                  </div>
                  {workout.location && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{workout.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Exercise List */}
            <div className="space-y-3">
              {workout.exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  workoutId={workout.id}
                  previousWorkout={getPreviousExercise(exercise.exerciseTypeId)}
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
