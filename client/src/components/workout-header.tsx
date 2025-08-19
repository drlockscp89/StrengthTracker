import { format } from "date-fns";
import { Dumbbell, ChartLine, Settings, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import GoalsSettings from "./goals-settings";

interface WorkoutHeaderProps {
  onShowHistory: () => void;
  onShowSettings: () => void;
}

export default function WorkoutHeader({ onShowHistory, onShowSettings }: WorkoutHeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Dumbbell className="text-white text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Strength Tracker</h1>
              <p className="text-sm text-gray-500">
                Today, {format(new Date(), "MMMM d, yyyy")}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <GoalsSettings 
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  <Target className="h-4 w-4" />
                </Button>
              }
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={onShowHistory}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
            >
              <ChartLine className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onShowSettings}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
