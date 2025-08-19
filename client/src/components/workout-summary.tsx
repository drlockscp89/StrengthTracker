import { WorkoutSummary as Summary } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Save, ChartLine } from "lucide-react";
import { useLocation } from "wouter";

interface WorkoutSummaryProps {
  summary: Summary;
  onSaveWorkout: () => void;
  duration?: number;
}

export default function WorkoutSummary({ summary, onSaveWorkout, duration }: WorkoutSummaryProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Workout Summary</h3>
        {duration && (
          <div className="text-sm text-gray-500">
            Duration: {duration} minutes
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {summary.completedExercises}
          </div>
          <div className="text-sm text-green-700">Completed</div>
        </div>
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {summary.inProgressExercises}
          </div>
          <div className="text-sm text-blue-700">In Progress</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-600">
            {summary.remainingExercises}
          </div>
          <div className="text-sm text-gray-700">Remaining</div>
        </div>
        <div className="text-center p-4 bg-primary-50 rounded-lg">
          <div className="text-2xl font-bold text-primary-600">
            {summary.totalSets}
          </div>
          <div className="text-sm text-primary-700">Total Sets</div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3">
        <Button 
          onClick={onSaveWorkout}
          className="flex-1 bg-primary-600 text-white hover:bg-primary-700"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Workout
        </Button>
        <Button 
          onClick={() => setLocation("/progress")}
          variant="outline"
          className="flex-1"
        >
          <ChartLine className="w-4 h-4 mr-2" />
          View Progress
        </Button>
      </div>
    </div>
  );
}
