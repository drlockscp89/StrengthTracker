import { DAYS_OF_WEEK } from "@/lib/constants";

interface WeeklyScheduleProps {
  currentDay?: number; // 0-6 (0 = Sunday, 1 = Monday, etc.)
  selectedDate?: string;
  onDateSelect?: (date: string) => void;
}

export default function WeeklySchedule({ 
  currentDay = new Date().getDay(), 
  selectedDate, 
  onDateSelect 
}: WeeklyScheduleProps) {
  // Convert to Monday-first format (0 = Monday, 6 = Sunday)
  const mondayFirstDay = currentDay === 0 ? 6 : currentDay - 1;

  // Get dates for the current week (Monday to Sunday)
  const getCurrentWeekDates = () => {
    const today = new Date();
    const mondayDate = new Date(today);
    const daysFromMonday = today.getDay() === 0 ? -6 : 1 - today.getDay();
    mondayDate.setDate(today.getDate() + daysFromMonday);
    
    return DAYS_OF_WEEK.map((_, index) => {
      const date = new Date(mondayDate);
      date.setDate(mondayDate.getDate() + index);
      return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    });
  };

  const weekDates = getCurrentWeekDates();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Schedule</h2>
        <div className="grid grid-cols-7 gap-2">
          {DAYS_OF_WEEK.map((day, index) => {
            const isCurrentDay = index === mondayFirstDay;
            const isTrainingDay = day.isTraining;
            const dayDate = weekDates[index];
            const isSelected = selectedDate === dayDate;
            
            return (
              <button
                key={day.name}
                onClick={() => isTrainingDay && onDateSelect?.(dayDate)}
                disabled={!isTrainingDay}
                className={`text-center p-3 rounded-lg border-2 transition-colors ${
                  isSelected
                    ? "bg-primary-100 border-primary-300 ring-2 ring-primary-200"
                    : isCurrentDay && isTrainingDay
                    ? "bg-primary-50 border-primary-200 hover:bg-primary-100"
                    : isCurrentDay && !isTrainingDay
                    ? "bg-orange-50 border-orange-200"
                    : isTrainingDay
                    ? "bg-gray-50 border-gray-200 hover:bg-gray-100 cursor-pointer"
                    : "bg-orange-50 border-orange-200 cursor-not-allowed"
                } ${!isTrainingDay ? 'opacity-75' : ''}`}
              >
                <div
                  className={`text-xs font-medium mb-1 ${
                    isCurrentDay && isTrainingDay
                      ? "text-primary-700"
                      : isCurrentDay && !isTrainingDay
                      ? "text-orange-700"
                      : isTrainingDay
                      ? "text-gray-600"
                      : "text-orange-700"
                  }`}
                >
                  {day.name}
                </div>
                <div
                  className={`text-sm font-semibold ${
                    isCurrentDay && isTrainingDay
                      ? "text-primary-900"
                      : isCurrentDay && !isTrainingDay
                      ? "text-orange-900"
                      : isTrainingDay
                      ? "text-gray-900"
                      : "text-orange-900"
                  }`}
                >
                  {day.label}
                </div>
                <div
                  className={`w-2 h-2 rounded-full mx-auto mt-2 ${
                    isCurrentDay && isTrainingDay
                      ? "bg-primary-500"
                      : isCurrentDay && !isTrainingDay
                      ? "bg-orange-400"
                      : isTrainingDay
                      ? "bg-gray-300"
                      : "bg-orange-400"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
