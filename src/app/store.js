import { configureStore } from '@reduxjs/toolkit';
import studentsReducer from '../features/students/studentsSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import filtersReducer from '../features/filters/filtersSlice';
import subjectsReducer from '../features/subjects/subjectsSlice';
import {
  actionLoggerMiddleware,
  localStoragePersistenceMiddleware,
  loadPersistedState,
} from './middleware';

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: {
      students: studentsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer,
      subjects: subjectsReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(actionLoggerMiddleware, localStoragePersistenceMiddleware),
  });

export const store = createAppStore(loadPersistedState());
