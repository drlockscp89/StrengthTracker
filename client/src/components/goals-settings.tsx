import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ExerciseType } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Target, Settings } from "lucide-react";

interface GoalsSettingsProps {
  trigger?: React.ReactNode;
}

export default function GoalsSettings({ trigger }: GoalsSettingsProps) {
  const [open, setOpen] = useState(false);
  const [goalInputs, setGoalInputs] = useState<Record<string, number>>({});
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: exerciseTypes, isLoading } = useQuery<ExerciseType[]>({
    queryKey: ["/api/exercise-types"],
  });

  const updateGoalMutation = useMutation({
    mutationFn: ({ id, goalWeight }: { id: string; goalWeight: number | null }) =>
      apiRequest("PATCH", `/api/exercise-types/${id}`, { goalWeight }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exercise-types"] });
      toast({
        title: "Goal updated",
        description: "Weight goal has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update goal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGoalChange = (exerciseId: string, value: string) => {
    const numValue = parseInt(value);
    setGoalInputs(prev => ({
      ...prev,
      [exerciseId]: isNaN(numValue) ? 0 : numValue
    }));
  };

  const handleSaveGoal = (exerciseId: string, currentGoal: number | null) => {
    const newGoal = goalInputs[exerciseId];
    if (newGoal !== undefined && newGoal !== currentGoal) {
      updateGoalMutation.mutate({ 
        id: exerciseId, 
        goalWeight: newGoal === 0 ? null : newGoal 
      });
    }
  };

  const getDisplayGoal = (exerciseId: string, currentGoal: number | null) => {
    if (goalInputs[exerciseId] !== undefined) {
      return goalInputs[exerciseId];
    }
    return currentGoal || 0;
  };

  if (isLoading) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Target className="w-4 h-4 mr-2" />
            Set Goals
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Target className="w-5 h-5" />
            <span>Weight Goals</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {exerciseTypes?.map((exercise) => (
            <div key={exercise.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-sm">{exercise.name}</h4>
                <p className="text-xs text-gray-500">Current goal: {exercise.goalWeight || "Not set"} lbs</p>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Goal"
                  value={getDisplayGoal(exercise.id, exercise.goalWeight)}
                  onChange={(e) => handleGoalChange(exercise.id, e.target.value)}
                  className="w-20 h-8 text-sm"
                  min="0"
                />
                <span className="text-xs text-gray-500">lbs</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSaveGoal(exercise.id, exercise.goalWeight)}
                  disabled={updateGoalMutation.isPending}
                  className="h-8 px-2 text-xs"
                >
                  Save
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-gray-600">
            Set weight goals for each exercise to track your strength progression toward target weights.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}