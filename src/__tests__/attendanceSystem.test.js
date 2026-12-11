import studentsReducer, {
  addStudent,
  updateStudent,
  deleteStudent,
} from '../features/students/studentsSlice';
import attendanceReducer, {
  markAttendance,
  updateAttendanceRecord,
} from '../features/attendance/attendanceSlice';
import {
  selectStudentAttendanceSummaries,
  selectLowAttendanceStudents,
  selectOverallAttendanceStats,
} from '../features/attendance/selectors';

describe('Student Attendance Management System - Reducers & Selectors', () => {
  test('studentsSlice handles add, update, and delete student actions', () => {
    let state = {
      items: [
        {
          id: 'STU1',
          name: 'Alice',
          department: 'CS',
          semester: '4',
          section: 'A',
          email: 'alice@edu.com',
        },
      ],
      status: 'idle',
      error: null,
    };

    // Add student
    state = studentsReducer(
      state,
      addStudent({
        id: 'STU2',
        name: 'Bob',
        department: 'CS',
        semester: '4',
        section: 'A',
        email: 'bob@edu.com',
      })
    );
    expect(state.items).toHaveLength(2);

    // Update student
    state = studentsReducer(state, updateStudent({ id: 'STU2', name: 'Bob Builder' }));
    expect(state.items.find((s) => s.id === 'STU2').name).toBe('Bob Builder');

    // Delete student
    state = studentsReducer(state, deleteStudent('STU1'));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe('STU2');
  });

  test('attendanceSlice prevents duplicate attendance entries and allows explicit updates', () => {
    let state = {
      records: [],
      syncStatus: 'idle',
      lastSyncedAt: null,
      error: null,
      duplicateWarning: null,
    };

    // Initial mark
    state = attendanceReducer(
      state,
      markAttendance({
        studentId: 'STU1',
        subjectId: 'CS401',
        date: '2026-05-10',
        status: 'P',
      })
    );
    expect(state.records).toHaveLength(1);
    expect(state.duplicateWarning).toBeNull();

    // Duplicate entry blocked
    state = attendanceReducer(
      state,
      markAttendance({
        studentId: 'STU1',
        subjectId: 'CS401',
        date: '2026-05-10',
        status: 'A',
        allowUpdate: false,
      })
    );
    expect(state.records).toHaveLength(1);
    expect(state.records[0].status).toBe('P');
    expect(state.duplicateWarning).toMatch(/Duplicate prevented/i);

    // Explicit update succeeds
    state = attendanceReducer(
      state,
      updateAttendanceRecord({
        studentId: 'STU1',
        subjectId: 'CS401',
        date: '2026-05-10',
        status: 'PL',
      })
    );
    expect(state.records[0].status).toBe('PL');
  });

  test('memoized selectors calculate percentages, totals, and low-attendance threshold accurately', () => {
    const mockState = {
      students: {
        items: [
          { id: 'S1', name: 'High Attender', department: 'CS', semester: '4', section: 'A', email: 's1@edu.com' },
          { id: 'S2', name: 'Low Attender', department: 'CS', semester: '4', section: 'A', email: 's2@edu.com' },
        ],
      },
      subjects: {
        items: [{ id: 'CS401', code: 'CS401', name: 'Algorithms', department: 'CS', semester: '4' }],
      },
      attendance: {
        records: [
          { id: '1', studentId: 'S1', subjectId: 'CS401', date: '2026-05-01', status: 'P' },
          { id: '2', studentId: 'S1', subjectId: 'CS401', date: '2026-05-02', status: 'E' },
          { id: '3', studentId: 'S2', subjectId: 'CS401', date: '2026-05-01', status: 'A' },
          { id: '4', studentId: 'S2', subjectId: 'CS401', date: '2026-05-02', status: 'A' },
          { id: '5', studentId: 'S2', subjectId: 'CS401', date: '2026-05-03', status: 'L' },
        ],
      },
      filters: {
        lowAttendanceThreshold: 45,
      },
    };

    const stats = selectOverallAttendanceStats(mockState);
    expect(stats.totalStudents).toBe(2);
    expect(stats.presentCount).toBe(1);
    expect(stats.absentCount).toBe(2);
    expect(stats.lateCount).toBe(1);
    expect(stats.engagementCount).toBe(1);

    const summaries = selectStudentAttendanceSummaries(mockState);
    const s1 = summaries.find((s) => s.id === 'S1');
    const s2 = summaries.find((s) => s.id === 'S2');

    expect(s1.percentage).toBe(100);
    expect(s2.percentage).toBe(33.33); // 1 attended (L) out of 3 classes

    const lowStudents = selectLowAttendanceStudents(mockState);
    expect(lowStudents).toHaveLength(1);
    expect(lowStudents[0].id).toBe('S2');
  });
});
