import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { WorkoutWithExercises } from "@shared/schema";
import WorkoutHeader from "@/components/workout-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, Check, X } from "lucide-react";

export default function History() {
  const { data: workouts, isLoading } = useQuery<WorkoutWithExercises[]>({
    queryKey: ["/api/workouts"],
  });

  const handleShowHistory = () => {
    console.log("Show history");
  };

  const handleShowSettings = () => {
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
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Workout History</h2>
        
        {!workouts || workouts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-gray-500">No workout history available yet.</p>
              <p className="text-sm text-gray-400 mt-2">Complete your first workout to see it here!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {workouts.map((workout) => {
              const completedExercises = workout.exercises.filter(ex => ex.completed).length;
              const totalExercises = workout.exercises.length;
              const totalReps = workout.exercises.reduce((sum, ex) => 
                sum + ex.sets.reduce((setSum, reps) => setSum + reps, 0), 0
              );
              
              return (
                <Card key={workout.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {format(new Date(workout.date), "EEEE, MMMM d, yyyy")}
                      </CardTitle>
                      <Badge
                        variant={workout.completed ? "default" : "secondary"}
                        className={workout.completed ? "bg-green-100 text-green-800" : ""}
                      >
                        {workout.completed ? (
                          <>
                            <Check className="w-3 h-3 mr-1" />
                            Completed
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3 mr-1" />
                            Incomplete
                          </>
                        )}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      {workout.location && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{workout.location}</span>
                        </div>
                      )}
                      {workout.duration && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{workout.duration} min</span>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {/* Summary Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-bold text-gray-900">
                          {completedExercises}/{totalExercises}
                        </div>
                        <div className="text-xs text-gray-600">Exercises</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg font-bold text-blue-600">{totalReps}</div>
                        <div className="text-xs text-blue-700">Total Reps</div>
                      </div>
                      <div className="text-center p-3 bg-primary-50 rounded-lg">
                        <div className="text-lg font-bold text-primary-600">
                          {Math.round((totalReps / (totalExercises * 25)) * 100)}%
                        </div>
                        <div className="text-xs text-primary-700">Completion</div>
                      </div>
                    </div>

                    {/* Exercise Details */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Exercises</h4>
                      <div className="grid gap-2">
                        {workout.exercises.map((exercise) => {
                          const totalReps = exercise.sets.reduce((sum, reps) => sum + reps, 0);
                          return (
                            <div
                              key={exercise.id}
                              className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center space-x-3">
                                <span className="text-sm font-medium text-gray-900">
                                  {exercise.exerciseType.name}
                                </span>
                                {exercise.completed && (
                                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                    <Check className="w-3 h-3 mr-1" />
                                    Done
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium text-gray-900">
                                  {exercise.weight} lbs
                                </div>
                                <div className="text-xs text-gray-600">
                                  {totalReps}/25 reps
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      
      <BottomNavigation />
    </div>
  );
}
