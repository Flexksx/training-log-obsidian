export { type ActivitySnapshot, type DashboardSource } from "./application/ports.ts";
export { loadDashboard } from "./application/use-cases.ts";
export {
  type ActivityDays,
  buildActivityDays,
  countActivities,
  countByActivity,
  lastActivity,
  WEEKLY_TARGET,
  weekStreaks,
} from "./domain/consistency.ts";
export type { Dashboard } from "./domain/dashboard.ts";
export { type PlanRow, planRows } from "./domain/plan-week.ts";
export type { AttendanceRecord, WorkoutRecord } from "./domain/records.ts";
export { type TodayWorkout, todayWorkoutOf } from "./domain/today-workout.ts";
export {
  totalDuration,
  type WeekTrainingTime,
  weeklyTrainingTime,
} from "./domain/training-time.ts";
export { GYM, type Visit, visitsOf } from "./domain/visit.ts";
