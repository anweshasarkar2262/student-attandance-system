import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { syncAttendanceBatchApi } from '../../utils/mockApi';

export const saveAttendanceToServer = createAsyncThunk(
  'attendance/saveAttendanceToServer',
  async (records, { rejectWithValue }) => {
    try {
      const response = await syncAttendanceBatchApi(records);
      return response;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to sync attendance');
    }
  }
);

const today = new Date();
const fmt = (d) => d.toISOString().split('T')[0];
const d1 = new Date(today);
d1.setDate(today.getDate() - 2);
const d2 = new Date(today);
d2.setDate(today.getDate() - 1);

// Valid statuses:
// 'P'  = Present
// 'A'  = Absent
// 'PL' = Internship placed
// 'E'  = Official Engagement
// 'L'  = Late
const initialRecords = [
  { id: 'STU101_CS401_' + fmt(d1), studentId: 'STU101', subjectId: 'CS401', date: fmt(d1), status: 'P' },
  { id: 'STU102_CS401_' + fmt(d1), studentId: 'STU102', subjectId: 'CS401', date: fmt(d1), status: 'PL' },
  { id: 'STU103_CS401_' + fmt(d1), studentId: 'STU103', subjectId: 'CS401', date: fmt(d1), status: 'A' },
  { id: 'STU101_CS401_' + fmt(d2), studentId: 'STU101', subjectId: 'CS401', date: fmt(d2), status: 'L' },
  { id: 'STU102_CS401_' + fmt(d2), studentId: 'STU102', subjectId: 'CS401', date: fmt(d2), status: 'E' },
  { id: 'STU103_CS401_' + fmt(d2), studentId: 'STU103', subjectId: 'CS401', date: fmt(d2), status: 'A' },
  { id: 'STU101_CS402_' + fmt(d2), studentId: 'STU101', subjectId: 'CS402', date: fmt(d2), status: 'P' },
  { id: 'STU102_CS402_' + fmt(d2), studentId: 'STU102', subjectId: 'CS402', date: fmt(d2), status: 'P' },
  { id: 'STU103_CS402_' + fmt(d2), studentId: 'STU103', subjectId: 'CS402', date: fmt(d2), status: 'A' },
];

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: initialRecords,
    syncStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    lastSyncedAt: null,
    error: null,
    duplicateWarning: null,
  },
  reducers: {
    // Prevents duplicate attendance entries for the same student, subject, and date.
    // If allowUpdate is false and record already exists, blocks creation and records a warning.
    markAttendance: (state, action) => {
      const { studentId, subjectId, date, status, allowUpdate = false } = action.payload;
      if (!studentId || !subjectId || !date || !status) return;

      const existingIndex = state.records.findIndex(
        (r) => r.studentId === studentId && r.subjectId === subjectId && r.date === date
      );

      if (existingIndex !== -1) {
        if (allowUpdate) {
          state.records[existingIndex].status = status;
          state.duplicateWarning = null;
        } else {
          state.duplicateWarning = `Duplicate prevented: Attendance for ${studentId} in ${subjectId} on ${date} already exists. Use Update mode to modify.`;
        }
        return;
      }

      state.duplicateWarning = null;
      state.records.push({
        id: `${studentId}_${subjectId}_${date}`,
        studentId,
        subjectId,
        date,
        status,
      });
    },

    updateAttendanceRecord: (state, action) => {
      const { studentId, subjectId, date, status } = action.payload;
      const existingIndex = state.records.findIndex(
        (r) => r.studentId === studentId && r.subjectId === subjectId && r.date === date
      );
      if (existingIndex !== -1) {
        state.records[existingIndex].status = status;
        state.duplicateWarning = null;
      }
    },

    // Upsert batch for a class session without duplicating (studentId, subjectId, date)
    saveBulkAttendance: (state, action) => {
      const entries = action.payload; // Array<{ studentId, subjectId, date, status }>
      entries.forEach(({ studentId, subjectId, date, status }) => {
        if (!studentId || !subjectId || !date || !status) return;
        const existingIndex = state.records.findIndex(
          (r) => r.studentId === studentId && r.subjectId === subjectId && r.date === date
        );
        if (existingIndex !== -1) {
          state.records[existingIndex].status = status;
        } else {
          state.records.push({
            id: `${studentId}_${subjectId}_${date}`,
            studentId,
            subjectId,
            date,
            status,
          });
        }
      });
      state.duplicateWarning = null;
    },

    deleteAttendanceRecord: (state, action) => {
      state.records = state.records.filter((r) => r.id !== action.payload);
    },

    clearDuplicateWarning: (state) => {
      state.duplicateWarning = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendanceToServer.pending, (state) => {
        state.syncStatus = 'loading';
        state.error = null;
      })
      .addCase(saveAttendanceToServer.fulfilled, (state, action) => {
        state.syncStatus = 'succeeded';
        state.lastSyncedAt = action.payload.timestamp;
      })
      .addCase(saveAttendanceToServer.rejected, (state, action) => {
        state.syncStatus = 'failed';
        state.error = action.payload || 'Sync failed';
      });
  },
});

export const {
  markAttendance,
  updateAttendanceRecord,
  saveBulkAttendance,
  deleteAttendanceRecord,
  clearDuplicateWarning,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
