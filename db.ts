
import { AppState, Role, Student, Group, AttendanceRecord, PaymentRecord, LogEntry, AttendanceStatus, Archive } from './types';

const DB_KEY = 'STU_PRO_COMMERCIAL_DATABASE_V6';

const initialData: AppState = {
  students: [],
  groups: [],
  attendance: [],
  payments: [],
  archives: [],
  logs: [],
  currentUser: Role.ADMIN,
  counters: {
    students: 101,
    attendance: 1,
    payments: 1,
    logs: 1
  }
};

export const getDB = (): AppState => {
  try {
    const data = localStorage.getItem(DB_KEY);
    if (!data) {
      localStorage.setItem(DB_KEY, JSON.stringify(initialData));
      return initialData;
    }
    const parsed = JSON.parse(data);
    return { ...initialData, ...parsed };
  } catch (error) {
    return initialData;
  }
};

export const saveDB = (data: AppState) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const markAttendanceProfessional = (studentId: number, slotIndex: number, status: AttendanceStatus, notes: string = '') => {
  const db = getDB();
  const date = new Date().toLocaleDateString('en-CA');
  const time = new Date().toLocaleTimeString('ar-EG');
  
  const student = db.students.find(s => s.id === studentId);
  if (!student) return;

  const group = db.groups.find(g => g.id === student.groupId);
  const maxSess = group?.sessionsPerMonth || 4;

  const existingIdx = db.attendance.findIndex(a => a.studentId === studentId && a.sessionIndex === slotIndex);
  const prevStatus = existingIdx !== -1 ? db.attendance[existingIdx].status : AttendanceStatus.NOT_MARKED;

  const isConsuming = (st: AttendanceStatus) => 
    st === AttendanceStatus.PRESENT || 
    st === AttendanceStatus.ABSENT_COUNTED || 
    st === AttendanceStatus.LATE || 
    st === AttendanceStatus.LEFT_EARLY;

  if (!isConsuming(prevStatus) && isConsuming(status)) {
    if (student.remainingSessions > 0) student.remainingSessions -= 1;
  } else if (isConsuming(prevStatus) && !isConsuming(status)) {
    if (student.remainingSessions < maxSess) student.remainingSessions += 1;
  }

  if (existingIdx !== -1) {
    db.attendance[existingIdx] = { ...db.attendance[existingIdx], status, notes, date, time };
  } else {
    db.attendance.push({
      id: db.counters.attendance++,
      studentId,
      groupId: student.groupId,
      sessionIndex: slotIndex,
      date,
      time,
      status,
      notes
    });
  }

  saveDB(db);
};

export const recordPayment = (payment: Omit<PaymentRecord, 'id' | 'date' | 'timestamp' | 'recordedBy'>) => {
  const db = getDB();
  const student = db.students.find(s => s.id === payment.studentId);
  if (!student) return;

  db.payments.push({
    ...payment,
    id: db.counters.payments++,
    date: new Date().toLocaleDateString('en-CA'),
    timestamp: Date.now(),
    recordedBy: db.currentUser
  });

  if (student.debtMonths > 0) student.debtMonths -= 1;
  else student.isPaid = true;

  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'تحصيل مالي',
    user: db.currentUser,
    details: `تم تحصيل مبلغ ${payment.amount} ج من الطالب ${student.name}`
  });

  saveDB(db);
};

export const startNewMonthForGroup = (groupId: string, monthName: string) => {
  const db = getDB();
  const group = db.groups.find(g => g.id === groupId);
  if (!group) return;

  db.archives.unshift({
    id: `ARCH-${Date.now()}-${groupId}`,
    groupId,
    monthName,
    timestamp: Date.now(),
    attendance: db.attendance.filter(a => a.groupId === groupId),
    payments: db.payments.filter(p => db.students.find(s => s.id === p.studentId)?.groupId === groupId)
  });

  db.students = db.students.map(s => {
    if (s.groupId === groupId) {
      let d = s.debtMonths;
      if (!s.isPaid) d += 1;
      return { ...s, isPaid: false, debtMonths: d, remainingSessions: group.sessionsPerMonth };
    }
    return s;
  });

  db.attendance = db.attendance.filter(a => a.groupId !== groupId);

  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'تصفير دورة',
    user: db.currentUser,
    details: `تم أرشفة وبدء دورة جديدة لمجموعة ${group.name} - شهر ${monthName}`
  });

  saveDB(db);
};

export const startNewMonthForAllGroups = (monthName: string) => {
  const db = getDB();
  
  // 1. أرشفة البيانات العامة لهذا الشهر
  db.archives.unshift({
    id: `GLOBAL-ARCH-${Date.now()}`,
    monthName: `${monthName} (شامل)`,
    timestamp: Date.now(),
    attendance: [...db.attendance],
    payments: [...db.payments]
  });

  // 2. تحديث كافة الطلاب
  db.students = db.students.map(s => {
    const group = db.groups.find(g => g.id === s.groupId);
    let d = s.debtMonths;
    if (!s.isPaid) d += 1;
    return { 
      ...s, 
      isPaid: false, 
      debtMonths: d, 
      remainingSessions: group?.sessionsPerMonth || 4 
    };
  });

  // 3. تصفير الحضور الحالي تماماً
  db.attendance = [];

  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'تجديد شامل',
    user: db.currentUser,
    details: `تم بدء شهر جديد (${monthName}) لكافة الطلاب والمجموعات في النظام`
  });

  saveDB(db);
};

export const addStudent = (studentData: Omit<Student, 'id' | 'code' | 'remainingSessions' | 'isPaid' | 'debtMonths'>) => {
  const db = getDB();
  const nextId = db.counters.students++;
  const group = db.groups.find(g => g.id === studentData.groupId);
  const newStudent: Student = {
    ...studentData,
    id: nextId,
    code: `STU-${nextId}`,
    remainingSessions: group?.sessionsPerMonth || 4,
    isPaid: false,
    debtMonths: 0
  };
  db.students.push(newStudent);
  
  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'إضافة طالب',
    user: db.currentUser,
    details: `تم إضافة الطالب ${newStudent.name} إلى مجموعة ${group?.name || 'مجهولة'}`
  });

  saveDB(db);
  return newStudent;
};

export const updateStudent = (id: number, studentData: Partial<Student>) => {
  const db = getDB();
  const index = db.students.findIndex(s => s.id === id);
  if (index !== -1) {
    db.students[index] = { ...db.students[index], ...studentData };
    saveDB(db);
  }
};

export const deleteStudent = (id: number) => {
  const db = getDB();
  const student = db.students.find(s => s.id === id);
  db.students = db.students.filter(s => s.id !== id);
  db.attendance = db.attendance.filter(a => a.studentId !== id);
  
  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'حذف طالب',
    user: db.currentUser,
    details: `تم حذف الطالب ${student?.name || 'مجهول'}`
  });

  saveDB(db);
};

export const deletePayment = (id: number) => {
  const db = getDB();
  const paymentIdx = db.payments.findIndex(p => p.id === id);
  if (paymentIdx === -1) return;
  const payment = db.payments[paymentIdx];
  const student = db.students.find(s => s.id === payment.studentId);
  if (student) {
    if (payment.month.includes('مديونية')) {
      student.debtMonths += 1;
    } else {
      student.isPaid = false;
    }
  }
  db.payments.splice(paymentIdx, 1);
  
  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'حذف عملية دفع',
    user: db.currentUser,
    details: `تم التراجع عن تحصيل مبلغ ${payment.amount} ج من الطالب ${student?.name || 'مجهول'}`
  });

  saveDB(db);
};

export const addGroup = (group: Omit<Group, 'id'>) => {
  const db = getDB();
  const id = `GRP-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  db.groups.push({ ...group, id });
  
  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'إضافة مجموعة',
    user: db.currentUser,
    details: `تم إنشاء مجموعة جديدة باسم ${group.name}`
  });

  saveDB(db);
};

export const deleteGroup = (id: string) => {
  const db = getDB();
  const group = db.groups.find(g => g.id === id);
  db.groups = db.groups.filter(g => g.id !== id);
  db.students = db.students.filter(s => s.groupId !== id);
  
  db.logs.unshift({
    id: db.counters.logs++,
    timestamp: Date.now(),
    action: 'حذف مجموعة',
    user: db.currentUser,
    details: `تم حذف مجموعة ${group?.name || 'مجهولة'} مع كافة طلابها`
  });

  saveDB(db);
};

export const deleteArchive = (id: string) => {
  const db = getDB();
  db.archives = db.archives.filter(a => a.id !== id);
  saveDB(db);
};

export const exportDatabase = () => {
  const db = getDB();
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `motafawk_db_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importDatabase = (content: string): boolean => {
  try {
    const data = JSON.parse(content);
    if (data && typeof data === 'object' && Array.isArray(data.students)) {
      saveDB(data);
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};
