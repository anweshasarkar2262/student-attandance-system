import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  markAttendance,
  updateAttendanceRecord,
  saveBulkAttendance,
  saveAttendanceToServer,
  clearDuplicateWarning,
} from '../features/attendance/attendanceSlice';
import { setSessionFilters } from '../features/filters/filtersSlice';
import { addSubject } from '../features/subjects/subjectsSlice';
import {
  selectSessionRegisteredStudents,
  selectAllSubjects,
  selectAllAttendance,
  selectFilters,
} from '../features/attendance/selectors';

const STATUS_OPTIONS = [
  { code: 'P', label: 'Present (P)' },
  { code: 'A', label: 'Absent (A)' },
  { code: 'PL', label: 'Internship Placed (PL)' },
  { code: 'E', label: 'Official Engagement (E)' },
  { code: 'L', label: 'Late (L)' },
];

export default function AttendanceMarker() {
  const dispatch = useDispatch();
  const registeredStudents = useSelector(selectSessionRegisteredStudents);
  const subjects = useSelector(selectAllSubjects);
  const allAttendance = useSelector(selectAllAttendance);
  const filters = useSelector(selectFilters);
  const { syncStatus, lastSyncedAt, duplicateWarning } = useSelector((state) => state.attendance);

  const [draftStatuses, setDraftStatuses] = useState({});
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubName, setNewSubName] = useState('');

  // Pre-populate draftStatuses from existing Redux records for selected date & subject
  useEffect(() => {
    const existingMap = {};
    registeredStudents.forEach((student) => {
      const found = allAttendance.find(
        (r) =>
          r.studentId === student.id &&
          r.subjectId === filters.sessionSubject &&
          r.date === filters.sessionDate
      );
      existingMap[student.id] = found ? found.status : 'P';
    });
    setDraftStatuses(existingMap);
  }, [registeredStudents, allAttendance, filters.sessionSubject, filters.sessionDate]);

  const handleSelectStatus = (studentId, status) => {
    setDraftStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSingleAction = (studentId, isAlreadyMarked) => {
    const status = draftStatuses[studentId] || 'P';
    if (isAlreadyMarked) {
      dispatch(
        updateAttendanceRecord({
          studentId,
          subjectId: filters.sessionSubject,
          date: filters.sessionDate,
          status,
        })
      );
    } else {
      dispatch(
        markAttendance({
          studentId,
          subjectId: filters.sessionSubject,
          date: filters.sessionDate,
          status,
          allowUpdate: false, // enforces duplicate check when creating new record
        })
      );
    }
  };

  const handleSaveEntireClass = () => {
    const entries = registeredStudents.map((student) => ({
      studentId: student.id,
      subjectId: filters.sessionSubject,
      date: filters.sessionDate,
      status: draftStatuses[student.id] || 'P',
    }));
    dispatch(saveBulkAttendance(entries));
    dispatch(saveAttendanceToServer(entries));
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubCode.trim() || !newSubName.trim()) return;
    dispatch(
      addSubject({
        code: newSubCode,
        name: newSubName,
        department: 'Computer Science',
        semester: filters.sessionSemester === 'ALL' ? '4' : filters.sessionSemester,
      })
    );
    setNewSubCode('');
    setNewSubName('');
  };

  return (
    <div>
      {/* Class Session Selection */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Select Class Session</h2>
          {lastSyncedAt && (
            <span style={{ fontSize: '0.78rem', color: '#16a34a', fontWeight: 600 }}>
              Last API Sync: {new Date(lastSyncedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={filters.sessionDate}
              onChange={(e) => dispatch(setSessionFilters({ sessionDate: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Subject</label>
            <select
              value={filters.sessionSubject}
              onChange={(e) => dispatch(setSessionFilters({ sessionSubject: e.target.value }))}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} - {sub.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Semester</label>
            <select
              value={filters.sessionSemester}
              onChange={(e) => dispatch(setSessionFilters({ sessionSemester: e.target.value }))}
            >
              <option value="ALL">All Semesters</option>
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Section</label>
            <select
              value={filters.sessionSection}
              onChange={(e) => dispatch(setSessionFilters({ sessionSection: e.target.value }))}
            >
              <option value="ALL">All Sections</option>
              {['A', 'B', 'C'].map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {duplicateWarning && (
        <div className="alert alert-error">
          <span>{duplicateWarning}</span>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => dispatch(clearDuplicateWarning())}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Registered Roster & Attendance Marking */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            Registered Class Roster ({registeredStudents.length} Students)
          </h2>
          <button
            type="button"
            className="btn btn-success"
            disabled={registeredStudents.length === 0 || syncStatus === 'loading'}
            onClick={handleSaveEntireClass}
          >
            {syncStatus === 'loading'
              ? 'Saving & Syncing...'
              : 'Save & Sync Class Attendance'}
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Dept / Sem / Sec</th>
                <th>Saved Status</th>
                <th>Mark / Update Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registeredStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                    No students registered for Semester {filters.sessionSemester}, Section{' '}
                    {filters.sessionSection}.
                  </td>
                </tr>
              ) : (
                registeredStudents.map((student) => {
                  const existingRecord = allAttendance.find(
                    (r) =>
                      r.studentId === student.id &&
                      r.subjectId === filters.sessionSubject &&
                      r.date === filters.sessionDate
                  );
                  const selectedStatus = draftStatuses[student.id] || 'P';

                  return (
                    <tr key={student.id}>
                      <td><strong>{student.id}</strong></td>
                      <td>{student.name}</td>
                      <td>{student.department} • Sem {student.semester}-{student.section}</td>
                      <td>
                        {existingRecord ? (
                          <span className={`badge badge-${existingRecord.status}`}>
                            Saved: {existingRecord.status}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Not marked</span>
                        )}
                      </td>
                      <td>
                        <div className="status-btn-group">
                          {STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.code}
                              type="button"
                              title={opt.label}
                              className={`status-pill ${
                                selectedStatus === opt.code ? `selected-${opt.code}` : ''
                              }`}
                              onClick={() => handleSelectStatus(student.id, opt.code)}
                            >
                              {opt.code}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            existingRecord ? 'btn-secondary' : 'btn-primary'
                          }`}
                          onClick={() => handleSingleAction(student.id, Boolean(existingRecord))}
                        >
                          {existingRecord ? 'Update' : 'Mark'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Subject Management */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Manage Subjects</h2>
        </div>
        <form onSubmit={handleAddSubject} className="form-grid">
          <div className="form-group">
            <label>Subject Code</label>
            <input
              type="text"
              placeholder="e.g. CS405"
              value={newSubCode}
              onChange={(e) => setNewSubCode(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Database Management Systems"
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              Add Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
