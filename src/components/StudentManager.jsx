import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addStudent,
  updateStudent,
  deleteStudent,
  fetchRemoteStudents,
} from '../features/students/studentsSlice';
import {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
} from '../features/filters/filtersSlice';
import {
  selectFilteredStudents,
  selectFilters,
} from '../features/attendance/selectors';

const emptyForm = {
  id: '',
  name: '',
  department: 'Computer Science',
  semester: '4',
  section: 'A',
  email: '',
};

export default function StudentManager() {
  const dispatch = useDispatch();
  const filteredStudents = useSelector(selectFilteredStudents);
  const filters = useSelector(selectFilters);
  const { status, error } = useSelector((state) => state.students);

  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.id.trim() || !formData.name.trim() || !formData.email.trim()) return;

    if (editingId) {
      dispatch(updateStudent(formData));
      setEditingId(null);
    } else {
      dispatch(addStudent(formData));
    }
    setFormData(emptyForm);
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setFormData({ ...student });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(emptyForm);
  };

  return (
    <div>
      {/* Add / Edit Student Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">{editingId ? `Edit Student (${editingId})` : 'Add New Student'}</h2>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={status === 'loading'}
            onClick={() => dispatch(fetchRemoteStudents())}
          >
            {status === 'loading' ? 'Fetching API...' : 'Sync Remote Students (AsyncThunk)'}
          </button>
        </div>

        {status === 'succeeded' && (
          <div className="alert alert-success">
            <span>Remote student directory synchronized via createAsyncThunk().</span>
          </div>
        )}
        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Student ID *</label>
            <input
              type="text"
              placeholder="e.g. STU109"
              value={formData.id}
              disabled={Boolean(editingId)}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              placeholder="e.g. Riya Sen"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Electronics">Electronics</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
            </select>
          </div>
          <div className="form-group">
            <label>Semester</label>
            <select
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
            >
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Section</label>
            <select
              value={formData.section}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
            >
              {['A', 'B', 'C'].map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              placeholder="student@university.edu"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Student' : 'Add Student'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Search & Filter Controls */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Student Directory ({filteredStudents.length})</h2>
        </div>

        <div className="form-grid" style={{ marginBottom: '1rem' }}>
          <div className="form-group">
            <label>Search by ID or Name</label>
            <input
              type="text"
              placeholder="Search STU101 or Aarav..."
              value={filters.studentSearch}
              onChange={(e) => dispatch(setStudentSearch(e.target.value))}
            />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select
              value={filters.studentDepartment}
              onChange={(e) => dispatch(setStudentDepartment(e.target.value))}
            >
              <option value="ALL">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Electronics">Electronics</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
            </select>
          </div>
          <div className="form-group">
            <label>Semester</label>
            <select
              value={filters.studentSemester}
              onChange={(e) => dispatch(setStudentSemester(e.target.value))}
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
              value={filters.studentSection}
              onChange={(e) => dispatch(setStudentSection(e.target.value))}
            >
              <option value="ALL">All Sections</option>
              {['A', 'B', 'C'].map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Section</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: '#64748b' }}>
                    No student records match the active search/filter criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.id}</strong></td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>Sem {student.semester}</td>
                    <td>{student.section}</td>
                    <td>{student.email}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => dispatch(deleteStudent(student.id))}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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
