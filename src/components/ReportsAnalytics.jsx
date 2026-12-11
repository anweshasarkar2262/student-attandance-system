import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  selectAllStudents,
  selectAllSubjects,
  selectFilters,
  selectAggregatedReport,
  selectFilteredReportRecords,
} from '../features/attendance/selectors';
import { setReportFilters } from '../features/filters/filtersSlice';
import { exportToCsv } from '../utils/csvExport';

export default function ReportsAnalytics() {
  const dispatch = useDispatch();
  const students = useSelector(selectAllStudents);
  const subjects = useSelector(selectAllSubjects);
  const filters = useSelector(selectFilters);
  const aggregatedRows = useSelector(selectAggregatedReport);
  const detailedRecords = useSelector(selectFilteredReportRecords);

  const handleExportSummaryCsv = () => {
    const filename = `attendance_${filters.reportType}_report_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    exportToCsv(filename, aggregatedRows);
  };

  const handleExportDetailedCsv = () => {
    const filename = `attendance_detailed_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    const rows = detailedRecords.map((r) => ({
      Date: r.date,
      Month: r.month,
      StudentID: r.studentId,
      StudentName: r.studentName,
      Department: r.department,
      Semester: r.semester,
      Section: r.section,
      SubjectCode: r.subjectId,
      SubjectName: r.subjectName,
      Status: r.status,
    }));
    exportToCsv(filename, rows);
  };

  const chartData = [...aggregatedRows].reverse().map((row) => ({
    label: `${row.period} (${row.subjectId})`,
    percentage: row.attendancePercentage,
  }));

  return (
    <div>
      {/* Report Filters */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Attendance Reports & Analytics</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-success" onClick={handleExportSummaryCsv}>
              Export Summary CSV
            </button>
            <button type="button" className="btn btn-primary" onClick={handleExportDetailedCsv}>
              Export Detailed Logs CSV
            </button>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Report Granularity</label>
            <select
              value={filters.reportType}
              onChange={(e) => dispatch(setReportFilters({ reportType: e.target.value }))}
            >
              <option value="daily">Daily Report</option>
              <option value="monthly">Monthly Report</option>
            </select>
          </div>

          <div className="form-group">
            <label>Filter by Student</label>
            <select
              value={filters.reportStudentId}
              onChange={(e) => dispatch(setReportFilters({ reportStudentId: e.target.value }))}
            >
              <option value="ALL">All Students</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.id} - {st.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Filter by Subject</label>
            <select
              value={filters.reportSubjectId}
              onChange={(e) => dispatch(setReportFilters({ reportSubjectId: e.target.value }))}
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} - {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Filter by Semester</label>
            <select
              value={filters.reportSemester}
              onChange={(e) => dispatch(setReportFilters({ reportSemester: e.target.value }))}
            >
              <option value="ALL">All Semesters</option>
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.reportStartDate}
              onChange={(e) => dispatch(setReportFilters({ reportStartDate: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.reportEndDate}
              onChange={(e) => dispatch(setReportFilters({ reportEndDate: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {filters.reportType === 'monthly' ? 'Monthly' : 'Daily'} Attendance Percentage Trend
          </h2>
        </div>
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="percentage"
                name="Attendance %"
                stroke="#2563eb"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Aggregated Daily / Monthly Report Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {filters.reportType === 'monthly' ? 'Monthly' : 'Daily'} Aggregated Report (
            {aggregatedRows.length} rows)
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>{filters.reportType === 'monthly' ? 'Month' : 'Date'}</th>
                <th>Subject</th>
                <th>Sem</th>
                <th>Total</th>
                <th>Present (P)</th>
                <th>Absent (A)</th>
                <th>Late (L)</th>
                <th>Internship (PL)</th>
                <th>Official (E)</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {aggregatedRows.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', color: '#64748b' }}>
                    No report records match the selected filters.
                  </td>
                </tr>
              ) : (
                aggregatedRows.map((row) => (
                  <tr key={`${row.period}_${row.subjectId}`}>
                    <td><strong>{row.period}</strong></td>
                    <td>{row.subjectId} - {row.subjectName}</td>
                    <td>Sem {row.semester}</td>
                    <td>{row.totalRecords}</td>
                    <td>{row.present}</td>
                    <td>{row.absent}</td>
                    <td>{row.late}</td>
                    <td>{row.internship}</td>
                    <td>{row.engagement}</td>
                    <td><strong>{row.attendancePercentage}%</strong></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
