import { useQuery } from "@tanstack/react-query";
import { WorkoutWithExercises } from "@shared/schema";
import WorkoutHeader from "@/components/workout-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function Progress() {
  const { data: workouts, isLoading } = useQuery<WorkoutWithExercises[]>({
    queryKey: ["/api/workouts"],
  });

  const handleShowHistory = () => {
    console.log("Show history");
  };

  const handleShowSettings = () => {
    console.log("Show settings");
  };

  // Calculate progress metrics
  const getExerciseProgress = () => {
    if (!workouts || workouts.length === 0) return [];

    const exerciseMap = new Map();

    // Group exercises by type across all workouts
    workouts.forEach(workout => {
      workout.exercises.forEach(exercise => {
        const key = exercise.exerciseTypeId;
        if (!exerciseMap.has(key)) {
          exerciseMap.set(key, {
            name: exercise.exerciseType.name,
            color: exercise.exerciseType.color,
            sessions: [],
          });
        }
        exerciseMap.get(key).sessions.push({
          date: workout.date,
          weight: exercise.weight,
          totalReps: exercise.sets.reduce((sum, reps) => sum + reps, 0),
          completed: exercise.completed,
        });
      });
    });

    // Calculate trends for each exercise
    return Array.from(exerciseMap.entries()).map(([key, data]) => {
      const sessions = data.sessions.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const latest = sessions[sessions.length - 1];
      const previous = sessions.length > 1 ? sessions[sessions.length - 2] : null;
      
      let trend = "same";
      let trendValue = 0;
      
      if (previous) {
        if (latest.weight > previous.weight) {
          trend = "up";
          trendValue = latest.weight - previous.weight;
        } else if (latest.weight < previous.weight) {
          trend = "down";
          trendValue = previous.weight - latest.weight;
        }
      }

      return {
        id: key,
        name: data.name,
        color: data.color,
        currentWeight: latest?.weight || 0,
        totalSessions: sessions.length,
        completedSessions: sessions.filter((s: any) => s.completed).length,
        trend,
        trendValue,
        averageReps: sessions.length > 0 
          ? Math.round(sessions.reduce((sum: number, s: any) => sum + s.totalReps, 0) / sessions.length)
          : 0,
      };
    });
  };

  const exerciseProgress = getExerciseProgress();
  const totalWorkouts = workouts?.length || 0;
  const completedWorkouts = workouts?.filter(w => w.completed).length || 0;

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
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Progress Overview</h2>
        
        {/* Overall Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary-600">{totalWorkouts}</div>
              <div className="text-sm text-gray-600">Total Workouts</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{completedWorkouts}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {totalWorkouts > 0 ? Math.round((completedWorkouts / totalWorkouts) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{exerciseProgress.length}</div>
              <div className="text-sm text-gray-600">Exercises</div>
            </CardContent>
          </Card>
        </div>

        {/* Exercise Progress */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Exercise Progress</h3>
          
          {exerciseProgress.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">No workout data available yet.</p>
                <p className="text-sm text-gray-400 mt-2">Start your first workout to see progress here!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {exerciseProgress.map((exercise) => (
                <Card key={exercise.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{exercise.name}</span>
                      <div className="flex items-center space-x-2">
                        {exercise.trend === "up" && (
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            <span className="text-sm">+{exercise.trendValue} lbs</span>
                          </div>
                        )}
                        {exercise.trend === "down" && (
                          <div className="flex items-center text-red-600">
                            <TrendingDown className="w-4 h-4 mr-1" />
                            <span className="text-sm">-{exercise.trendValue} lbs</span>
                          </div>
                        )}
                        {exercise.trend === "same" && (
                          <div className="flex items-center text-gray-600">
                            <Minus className="w-4 h-4 mr-1" />
                            <span className="text-sm">Same weight</span>
                          </div>
                        )}
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-xl font-bold text-primary-600">
                          {exercise.currentWeight} lbs
                        </div>
                        <div className="text-gray-600">Current Weight</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-gray-900">
                          {exercise.totalSessions}
                        </div>
                        <div className="text-gray-600">Sessions</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-green-600">
                          {exercise.completedSessions}
                        </div>
                        <div className="text-gray-600">Completed</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-blue-600">
                          {exercise.averageReps}
                        </div>
                        <div className="text-gray-600">Avg Reps</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
}
