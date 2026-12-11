import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchRemoteStudentsApi } from '../../utils/mockApi';

export const fetchRemoteStudents = createAsyncThunk(
  'students/fetchRemoteStudents',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchRemoteStudentsApi();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch students');
    }
  }
);

const initialStudents = [
  {
    id: 'STU101',
    name: 'Aarav Sharma',
    department: 'Computer Science',
    semester: '4',
    section: 'A',
    email: 'aarav.sharma@university.edu',
  },
  {
    id: 'STU102',
    name: 'Priya Patel',
    department: 'Computer Science',
    semester: '4',
    section: 'A',
    email: 'priya.patel@university.edu',
  },
  {
    id: 'STU103',
    name: 'Kabir Das',
    department: 'Computer Science',
    semester: '4',
    section: 'A',
    email: 'kabir.das@university.edu',
  },
  {
    id: 'STU104',
    name: 'Sneha Reddy',
    department: 'Electronics',
    semester: '4',
    section: 'B',
    email: 'sneha.reddy@university.edu',
  },
  {
    id: 'STU105',
    name: 'Vikramaditya Roy',
    department: 'Computer Science',
    semester: '6',
    section: 'A',
    email: 'vikram.roy@university.edu',
  },
];

const studentsSlice = createSlice({
  name: 'students',
  initialState: {
    items: initialStudents,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    addStudent: (state, action) => {
      const exists = state.items.some(
        (s) => s.id.toLowerCase() === action.payload.id.trim().toLowerCase()
      );
      if (!exists) {
        state.items.push({
          ...action.payload,
          id: action.payload.id.trim().toUpperCase(),
          name: action.payload.name.trim(),
          email: action.payload.email.trim(),
        });
      }
    },
    updateStudent: (state, action) => {
      const index = state.items.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
        };
      }
    },
    deleteStudent: (state, action) => {
      state.items = state.items.filter((s) => s.id !== action.payload);
    },
    resetStudentsError: (state) => {
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRemoteStudents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchRemoteStudents.fulfilled, (state, action) => {
        state.status = 'succeeded';
        action.payload.forEach((incoming) => {
          const exists = state.items.some((s) => s.id === incoming.id);
          if (!exists) {
            state.items.push(incoming);
          }
        });
      })
      .addCase(fetchRemoteStudents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Unable to load remote students';
      });
  },
});

export const { addStudent, updateStudent, deleteStudent, resetStudentsError } =
  studentsSlice.actions;
export default studentsSlice.reducer;
