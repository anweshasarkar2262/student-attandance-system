import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  selectOverallAttendanceStats,
  selectStudentAttendanceSummaries,
  selectLowAttendanceStudents,
  selectSubjectAttendanceSummaries,
  selectDateAttendanceSummaries,
  selectFilters,
} from '../features/attendance/selectors';
import { setLowAttendanceThreshold } from '../features/filters/filtersSlice';

const PIE_COLORS = ['#16a34a', '#dc2626', '#d97706', '#2563eb', '#9333ea'];

export default function DashboardOverview() {
  const dispatch = useDispatch();
  const stats = useSelector(selectOverallAttendanceStats);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const lowAttendanceStudents = useSelector(selectLowAttendanceStudents);
  const subjectSummaries = useSelector(selectSubjectAttendanceSummaries);
  const dateSummaries = useSelector(selectDateAttendanceSummaries);
  const { lowAttendanceThreshold } = useSelector(selectFilters);

  const pieData = [
    { name: 'Present (P)', value: stats.presentCount },
    { name: 'Absent (A)', value: stats.absentCount },
    { name: 'Late (L)', value: stats.lateCount },
    { name: 'Internship (PL)', value: stats.internshipCount },
    { name: 'Official Eng. (E)', value: stats.engagementCount },
  ].filter((item) => item.value > 0);

  return (
    <div>
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Students</div>
          <div className="kpi-value">{stats.totalStudents}</div>
          <div className="kpi-sub">Registered across all classes</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Present (P)</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{stats.presentCount}</div>
          <div className="kpi-sub">
            +{stats.internshipCount} Internship, +{stats.engagementCount} Official
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Absent (A)</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{stats.absentCount}</div>
          <div className="kpi-sub">Unexcused absences logged</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Late (L)</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{stats.lateCount}</div>
          <div className="kpi-sub">Counted with late arrival flag</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Overall Attendance %</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>{stats.overallPercentage}%</div>
          <div className="kpi-sub">{stats.totalRecords} total session entries</div>
        </div>
      </div>

      {/* Charts */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Attendance % by Subject</h2>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={subjectSummaries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subjectId" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Bar dataKey="percentage" name="Attendance %" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Attendance Status Distribution</h2>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Attendance Threshold Alert */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            Low Attendance Watchlist (Below {lowAttendanceThreshold}%)
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label htmlFor="threshold-input" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Threshold (%):
            </label>
            <input
              id="threshold-input"
              type="number"
              min="0"
              max="100"
              value={lowAttendanceThreshold}
              onChange={(e) => dispatch(setLowAttendanceThreshold(e.target.value))}
              style={{ width: '80px' }}
            />
          </div>
        </div>

        {lowAttendanceStudents.length === 0 ? (
          <p style={{ color: '#16a34a', fontWeight: 600, fontSize: '0.9rem' }}>
            All active students are currently at or above the {lowAttendanceThreshold}% threshold.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Dept / Sem / Sec</th>
                  <th>Attended / Total</th>
                  <th>Attendance %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowAttendanceStudents.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.id}</strong></td>
                    <td>{s.name}</td>
                    <td>{s.department} • Sem {s.semester}-{s.section}</td>
                    <td>{s.attended} / {s.totalClasses}</td>
                    <td><strong style={{ color: '#dc2626' }}>{s.percentage}%</strong></td>
                    <td><span className="badge badge-warn">Below {lowAttendanceThreshold}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summaries by Subject, Date, and Student */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Summary by Subject</h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Subject</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL</th>
                  <th>E</th>
                  <th>%</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummaries.map((sub) => (
                  <tr key={sub.subjectId}>
                    <td><strong>{sub.subjectId}</strong></td>
                    <td>{sub.subjectName}</td>
                    <td>{sub.present}</td>
                    <td>{sub.absent}</td>
                    <td>{sub.late}</td>
                    <td>{sub.internship}</td>
                    <td>{sub.engagement}</td>
                    <td><strong>{sub.percentage}%</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Summary by Date</h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Total</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL/E</th>
                  <th>%</th>
                </tr>
              </thead>
              <tbody>
                {dateSummaries.map((d) => (
                  <tr key={d.date}>
                    <td><strong>{d.date}</strong></td>
                    <td>{d.total}</td>
                    <td>{d.present}</td>
                    <td>{d.absent}</td>
                    <td>{d.late}</td>
                    <td>{d.internship + d.engagement}</td>
                    <td><strong>{d.percentage}%</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Summary by Individual Student</h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Sem / Sec</th>
                <th>P</th>
                <th>A</th>
                <th>L</th>
                <th>PL</th>
                <th>E</th>
                <th>Total</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {studentSummaries.map((st) => (
                <tr key={st.id}>
                  <td><strong>{st.id}</strong></td>
                  <td>{st.name}</td>
                  <td>Sem {st.semester} ({st.section})</td>
                  <td>{st.present}</td>
                  <td>{st.absent}</td>
                  <td>{st.late}</td>
                  <td>{st.internship}</td>
                  <td>{st.engagement}</td>
                  <td>{st.totalClasses}</td>
                  <td>
                    <span className={`badge ${st.isBelowThreshold ? 'badge-warn' : 'badge-ok'}`}>
                      {st.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
