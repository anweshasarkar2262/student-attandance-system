import { createSlice } from '@reduxjs/toolkit';

const initialSubjects = [
  { id: 'CS401', code: 'CS401', name: 'Data Structures & Algorithms', department: 'Computer Science', semester: '4' },
  { id: 'CS402', code: 'CS402', name: 'Operating Systems', department: 'Computer Science', semester: '4' },
  { id: 'CS601', code: 'CS601', name: 'Distributed Systems', department: 'Computer Science', semester: '6' },
  { id: 'EC401', code: 'EC401', name: 'Digital Signal Processing', department: 'Electronics', semester: '4' },
];

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: {
    items: initialSubjects,
  },
  reducers: {
    addSubject: (state, action) => {
      const exists = state.items.some(
        (sub) => sub.code.toLowerCase() === action.payload.code.trim().toLowerCase()
      );
      if (!exists) {
        const code = action.payload.code.trim().toUpperCase();
        state.items.push({
          id: code,
          code,
          name: action.payload.name.trim(),
          department: action.payload.department,
          semester: action.payload.semester,
        });
      }
    },
    deleteSubject: (state, action) => {
      state.items = state.items.filter((sub) => sub.id !== action.payload);
    },
  },
});

export const { addSubject, deleteSubject } = subjectsSlice.actions;
export default subjectsSlice.reducer;
