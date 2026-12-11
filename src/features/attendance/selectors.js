import { createSelector } from '@reduxjs/toolkit';

// Note on attendance credit:
// Present (P), Internship Placed (PL), Official Engagement (E), and Late (L) count as attended sessions;
// Absent (A) counts as missed.
export const ATTENDED_STATUSES = ['P', 'PL', 'E', 'L'];

export const selectAllStudents = (state) => state.students.items;
export const selectAllSubjects = (state) => state.subjects.items;
export const selectAllAttendance = (state) => state.attendance.records;
export const selectFilters = (state) => state.filters;

// 1. Filtered student directory (search by ID/name + filter by dept, semester, section)
export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const query = filters.studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !query ||
        s.id.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query);
      const matchesDept =
        filters.studentDepartment === 'ALL' || s.department === filters.studentDepartment;
      const matchesSem =
        filters.studentSemester === 'ALL' || s.semester === filters.studentSemester;
      const matchesSec =
        filters.studentSection === 'ALL' || s.section === filters.studentSection;
      return matchesQuery && matchesDept && matchesSem && matchesSec;
    });
  }
);

// 2. Students registered for the active attendance session (semester & section)
export const selectSessionRegisteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) =>
    students.filter(
      (s) =>
        (filters.sessionSemester === 'ALL' || s.semester === filters.sessionSemester) &&
        (filters.sessionSection === 'ALL' || s.section === filters.sessionSection)
    )
);

// 3. Overall KPI counts (Total students, Present, Absent, Late, Internship/Engagement)
export const selectOverallAttendanceStats = createSelector(
  [selectAllStudents, selectAllAttendance],
  (students, records) => {
    const totalStudents = students.length;
    const totalRecords = records.length;
    const presentCount = records.filter((r) => r.status === 'P').length;
    const absentCount = records.filter((r) => r.status === 'A').length;
    const lateCount = records.filter((r) => r.status === 'L').length;
    const internshipCount = records.filter((r) => r.status === 'PL').length;
    const engagementCount = records.filter((r) => r.status === 'E').length;
    const attendedCount = records.filter((r) => ATTENDED_STATUSES.includes(r.status)).length;

    const overallPercentage =
      totalRecords > 0 ? Number(((attendedCount / totalRecords) * 100).toFixed(2)) : 0;

    return {
      totalStudents,
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      internshipCount,
      engagementCount,
      attendedCount,
      overallPercentage,
    };
  }
);

// 4. Individual student attendance summary & percentage
export const selectStudentAttendanceSummaries = createSelector(
  [selectAllStudents, selectAllAttendance, selectFilters],
  (students, records, filters) => {
    const threshold = filters.lowAttendanceThreshold;
    return students.map((student) => {
      const studentRecords = records.filter((r) => r.studentId === student.id);
      const totalClasses = studentRecords.length;
      const present = studentRecords.filter((r) => r.status === 'P').length;
      const absent = studentRecords.filter((r) => r.status === 'A').length;
      const late = studentRecords.filter((r) => r.status === 'L').length;
      const internship = studentRecords.filter((r) => r.status === 'PL').length;
      const engagement = studentRecords.filter((r) => r.status === 'E').length;
      const attended = studentRecords.filter((r) =>
        ATTENDED_STATUSES.includes(r.status)
      ).length;

      const percentage =
        totalClasses > 0 ? Number(((attended / totalClasses) * 100).toFixed(2)) : 100;

      return {
        ...student,
        totalClasses,
        present,
        absent,
        late,
        internship,
        engagement,
        attended,
        percentage,
        isBelowThreshold: totalClasses > 0 && percentage < threshold,
      };
    });
  }
);

// 5. Students falling below configurable threshold
export const selectLowAttendanceStudents = createSelector(
  [selectStudentAttendanceSummaries],
  (summaries) => summaries.filter((s) => s.isBelowThreshold)
);

// 6. Summary grouped by Subject
export const selectSubjectAttendanceSummaries = createSelector(
  [selectAllSubjects, selectAllAttendance],
  (subjects, records) =>
    subjects.map((sub) => {
      const subRecords = records.filter((r) => r.subjectId === sub.id);
      const total = subRecords.length;
      const present = subRecords.filter((r) => r.status === 'P').length;
      const absent = subRecords.filter((r) => r.status === 'A').length;
      const late = subRecords.filter((r) => r.status === 'L').length;
      const internship = subRecords.filter((r) => r.status === 'PL').length;
      const engagement = subRecords.filter((r) => r.status === 'E').length;
      const attended = subRecords.filter((r) => ATTENDED_STATUSES.includes(r.status)).length;
      const percentage = total > 0 ? Number(((attended / total) * 100).toFixed(2)) : 0;

      return {
        subjectId: sub.id,
        subjectName: sub.name,
        department: sub.department,
        semester: sub.semester,
        total,
        present,
        absent,
        late,
        internship,
        engagement,
        percentage,
      };
    })
);

// 7. Summary grouped by Date
export const selectDateAttendanceSummaries = createSelector(
  [selectAllAttendance],
  (records) => {
    const map = {};
    records.forEach((r) => {
      if (!map[r.date]) {
        map[r.date] = {
          date: r.date,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          internship: 0,
          engagement: 0,
          attended: 0,
        };
      }
      const entry = map[r.date];
      entry.total += 1;
      if (r.status === 'P') entry.present += 1;
      if (r.status === 'A') entry.absent += 1;
      if (r.status === 'L') entry.late += 1;
      if (r.status === 'PL') entry.internship += 1;
      if (r.status === 'E') entry.engagement += 1;
      if (ATTENDED_STATUSES.includes(r.status)) entry.attended += 1;
    });

    return Object.values(map)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((item) => ({
        ...item,
        percentage: item.total > 0 ? Number(((item.attended / item.total) * 100).toFixed(2)) : 0,
      }));
  }
);

// 8. Filtered Report Records (by student, subject, semester, and date range)
export const selectFilteredReportRecords = createSelector(
  [selectAllAttendance, selectAllStudents, selectAllSubjects, selectFilters],
  (records, students, subjects, filters) => {
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectMap = Object.fromEntries(subjects.map((sub) => [sub.id, sub]));

    return records
      .filter((r) => {
        const student = studentMap[r.studentId];
        if (!student) return false;
        if (filters.reportStudentId !== 'ALL' && r.studentId !== filters.reportStudentId) {
          return false;
        }
        if (filters.reportSubjectId !== 'ALL' && r.subjectId !== filters.reportSubjectId) {
          return false;
        }
        if (filters.reportSemester !== 'ALL' && student.semester !== filters.reportSemester) {
          return false;
        }
        if (filters.reportStartDate && r.date < filters.reportStartDate) {
          return false;
        }
        if (filters.reportEndDate && r.date > filters.reportEndDate) {
          return false;
        }
        return true;
      })
      .map((r) => {
        const student = studentMap[r.studentId] || {};
        const subject = subjectMap[r.subjectId] || {};
        return {
          ...r,
          studentName: student.name || r.studentId,
          department: student.department || '-',
          semester: student.semester || '-',
          section: student.section || '-',
          subjectName: subject.name || r.subjectId,
          month: r.date.slice(0, 7), // YYYY-MM
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }
);

// 9. Aggregated Daily or Monthly Report rows based on reportType
export const selectAggregatedReport = createSelector(
  [selectFilteredReportRecords, selectFilters],
  (filteredRecords, filters) => {
    const isMonthly = filters.reportType === 'monthly';
    const groups = {};

    filteredRecords.forEach((rec) => {
      const periodKey = isMonthly ? rec.month : rec.date;
      const groupKey = `${periodKey}_${rec.subjectId}`;

      if (!groups[groupKey]) {
        groups[groupKey] = {
          period: periodKey,
          subjectId: rec.subjectId,
          subjectName: rec.subjectName,
          semester: rec.semester,
          totalRecords: 0,
          present: 0,
          absent: 0,
          late: 0,
          internship: 0,
          engagement: 0,
          attended: 0,
        };
      }

      const g = groups[groupKey];
      g.totalRecords += 1;
      if (rec.status === 'P') g.present += 1;
      if (rec.status === 'A') g.absent += 1;
      if (rec.status === 'L') g.late += 1;
      if (rec.status === 'PL') g.internship += 1;
      if (rec.status === 'E') g.engagement += 1;
      if (ATTENDED_STATUSES.includes(rec.status)) g.attended += 1;
    });

    return Object.values(groups)
      .sort((a, b) => b.period.localeCompare(a.period))
      .map((g) => ({
        ...g,
        attendancePercentage:
          g.totalRecords > 0 ? Number(((g.attended / g.totalRecords) * 100).toFixed(2)) : 0,
      }));
  }
);
