export type StalledStage = "NO_SETUP" | "NO_EMPLOYEES" | "NO_ATTENDANCE";

export interface StalledWorkspace {
  id: string;
  name: string;
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string | null;
  stage: StalledStage;
  employeesCount: number;
  attendanceCount: number;
}

export interface RetentionAnalytics {
  dauUsers: number;
  wauUsers: number;
  dauWorkspaces: number;
  wauWorkspaces: number;
  funnel: {
    totalWorkspaces: number;
    withSetup: number;
    withEmployees: number;
    withAttendance: number;
  };
  stalledWorkspaces: StalledWorkspace[];
}
