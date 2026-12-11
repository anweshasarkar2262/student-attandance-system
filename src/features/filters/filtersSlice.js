import { createSlice } from '@reduxjs/toolkit';

const todayStr = new Date().toISOString().split('T')[0];

const initialState = {
  // Student directory search & filters
  studentSearch: '',
  studentDepartment: 'ALL',
  studentSemester: 'ALL',
  studentSection: 'ALL',

  // Active attendance session filters
  sessionDate: todayStr,
  sessionSubject: 'CS401',
  sessionSemester: '4',
  sessionSection: 'A',

  // Configurable low-attendance threshold (%)
  lowAttendanceThreshold: 45,

  // Report filters
  reportType: 'daily', // 'daily' | 'monthly'
  reportStudentId: 'ALL',
  reportSubjectId: 'ALL',
  reportSemester: 'ALL',
  reportStartDate: '',
  reportEndDate: '',
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStudentSearch: (state, action) => {
      state.studentSearch = action.payload;
    },
    setStudentDepartment: (state, action) => {
      state.studentDepartment = action.payload;
    },
    setStudentSemester: (state, action) => {
      state.studentSemester = action.payload;
    },
    setStudentSection: (state, action) => {
      state.studentSection = action.payload;
    },
    setSessionFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
    setLowAttendanceThreshold: (state, action) => {
      const val = Number(action.payload);
      state.lowAttendanceThreshold = Number.isNaN(val) ? 45 : Math.max(0, Math.min(100, val));
    },
    setReportFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
    resetAllFilters: () => initialState,
  },
});

export const {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
  setSessionFilters,
  setLowAttendanceThreshold,
  setReportFilters,
  resetAllFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;
