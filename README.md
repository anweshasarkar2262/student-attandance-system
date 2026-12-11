# Student Attendance Management System (Redux Toolkit)

A comprehensive React application built with Create React App (`react-scripts`) and Redux Toolkit (`@reduxjs/toolkit`) fulfilling all Assignment 13 requirements.

## Features Implemented
- **Centralized Redux Store (`configureStore`)**: Separate slices for `students`, `attendance`, `filters`, and `subjects`.
- **Custom Middleware**: Action logger & state persistence middleware (`localStorage`) preserving data across browser refreshes.
- **Async Thunks (`createAsyncThunk` & `extraReducers`)**: Simulated REST API endpoints to fetch initial/remote student records and sync attendance batches with loading, success, and error states.
- **Memoized Selectors (`createSelector`)**: Derived state calculating attendance totals, percentages, subject/student/date summaries, and configurable low-attendance threshold alerts.
- **Student Management**: Add, edit, delete, search (by ID or name), and filter (by department, semester, section) students.
- **Attendance Marking**: Filter class roster by date, subject, semester, and section; mark Present (`P`), Absent (`A`), Internship Placed (`PL`), Official Engagement (`E`), or Late (`L`), with duplicate prevention for `(studentId, subjectId, date)`.
- **Analytics, Charts & CSV Export**: Daily and monthly attendance reports filterable by student, subject, semester, and date range, interactive Recharts visualizations, and one-click CSV export.
- **Unit Tests**: Jest test suite covering reducers, duplicate prevention, selectors, and attendance percentage calculations.

## Getting Started

1. Extract the ZIP archive.
2. Open a terminal inside the `student-attendance-system` folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm start
   ```
5. Run unit tests:
   ```bash
   npm test
   ```
