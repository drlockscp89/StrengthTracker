export const EXERCISE_COLORS = {
  primary: "bg-blue-100 text-blue-600",
  red: "bg-red-100 text-red-600",
  purple: "bg-purple-100 text-purple-600",
  orange: "bg-orange-100 text-orange-600",
  green: "bg-green-100 text-green-600",
  blue: "bg-blue-100 text-blue-600",
  indigo: "bg-indigo-100 text-indigo-600",
  teal: "bg-teal-100 text-teal-600",
};

export const EXERCISE_ICONS = {
  "weight-hanging": "🏋️",
  "dumbbell": "🏋️‍♂️",
  "arrows-alt-h": "↔️",
  "arrow-up": "⬆️",
  "minus": "➖",
  "arrows-alt-v": "↕️",
  "arrow-down": "⬇️",
  "grip-lines": "📏",
};

export const DAYS_OF_WEEK = [
  { name: "MON", label: "Training", isTraining: true },
  { name: "TUE", label: "Training", isTraining: true },
  { name: "WED", label: "Training", isTraining: true },
  { name: "THU", label: "Training", isTraining: true },
  { name: "FRI", label: "Training", isTraining: true },
  { name: "SAT", label: "Rest", isTraining: false },
  { name: "SUN", label: "Rest", isTraining: false },
];

export const getRepColor = (reps: number, setIndex: number, isCompleted: boolean) => {
  if (reps === 0 && !isCompleted) return "bg-gray-100 border-gray-300 text-gray-500";
  if (reps === 5) return "bg-green-100 border-green-300 text-green-800";
  if (reps >= 3) return "bg-yellow-100 border-yellow-300 text-yellow-800";
  if (reps > 0) return "bg-blue-100 border-blue-300 text-blue-800";
  return "bg-gray-100 border-gray-300 text-gray-500";
};
