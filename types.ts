
export enum Role {
  ADMIN = 'ADMIN',
  ASSISTANT = 'ASSISTANT'
}

export enum AttendanceStatus {
  NOT_MARKED = 'لم يحضر',
  PRESENT = 'حضور ✅',
  ABSENT_COUNTED = 'غياب (يخصم) ❌',
  ABSENT_EXCUSED = 'غياب (بعذر) 📝',
  LATE = 'متأخر ⏰',
  LEFT_EARLY = 'استئذان 🏃'
}

export interface Student {
  id: number;
  code: string;
  name: string;
  grade: string;
  parentPhone: string;
  fees: number;
  notes: string;
  groupId: string;
  remainingSessions: number;
  isPaid: boolean;
  debtMonths: number;
}

export interface Group {
  id: string;
  name: string;
  grade: string;
  sessionsPerMonth: number;
}

export interface AttendanceRecord {
  id: number;
  studentId: number;
  groupId: string;
  sessionIndex: number; 
  date: string;
  time: string;
  status: AttendanceStatus;
  notes: string;
}

export interface PaymentRecord {
  id: number;
  studentId: number;
  amount: number;
  month: string;
  date: string;
  timestamp: number;
  recordedBy: Role;
}

export interface LogEntry {
  id: number;
  timestamp: number;
  action: string;
  user: Role;
  details: string;
}

export interface Archive {
  id: string;
  groupId?: string;
  monthName: string;
  timestamp: number;
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
}

export interface AppState {
  students: Student[];
  groups: Group[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  archives: Archive[];
  logs: LogEntry[];
  currentUser: Role;
  counters: {
    students: number;
    attendance: number;
    payments: number;
    logs: number;
  };
}
