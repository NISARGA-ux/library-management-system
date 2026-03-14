"use client";
import { useState, useEffect } from 'react';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    Student_ID: '', Name: '', Email: '', Phone: '', Department: '', Year: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [search]);

  const fetchStudents = async () => {
    try {
      const res = await fetch(`/api/students${search ? `?q=${search}` : ''}`);
      const data = await res.json();
      setStudents(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isEditing ? `/api/students/${formData.Student_ID}` : '/api/students';
    const method = isEditing ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        fetchStudents();
        setShowForm(false);
        setFormData({ Student_ID: '', Name: '', Email: '', Phone: '', Department: '', Year: '' });
        setIsEditing(false);
      } else {
        const err = await res.json();
        alert(err.error || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (student) => {
    setFormData(student);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchStudents();
      } else {
        const err = await res.json();
        alert(err.error || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="page-actions">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Students</h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search students..."
            className="form-input search-bar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setIsEditing(false); setFormData({ Student_ID: '', Name: '', Email: '', Phone: '', Department: '', Year: '' }); }}>
            {showForm ? 'Cancel' : '+ Add Student'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 className="section-title">{isEditing ? 'Edit Student' : 'Add New Student'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input required type="text" name="Student_ID" className="form-input" value={formData.Student_ID} onChange={handleInputChange} disabled={isEditing} />
              </div>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input required type="text" name="Name" className="form-input" value={formData.Name} onChange={handleInputChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input required type="email" name="Email" className="form-input" value={formData.Email} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input required type="text" name="Phone" className="form-input" value={formData.Phone} onChange={handleInputChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Department</label>
                <input required type="text" name="Department" className="form-input" value={formData.Department} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select required name="Year" className="form-input" value={formData.Year} onChange={handleInputChange}>
                  <option value="">Select Year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">{isEditing ? 'Update Student' : 'Save Student'}</button>
          </form>
        </div>
      )}

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem' }}>Loading students...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Dept / Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No students found</td></tr>
              ) : (
                students.map((student) => (
                  <tr key={student.Student_ID}>
                    <td>{student.Student_ID}</td>
                    <td style={{ fontWeight: 500 }}>{student.Name}</td>
                    <td>
                      <div>{student.Email}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{student.Phone}</div>
                    </td>
                    <td>
                      <div>{student.Department}</div>
                      <div className="badge badge-success" style={{ display: 'inline-block', marginTop: '0.25rem' }}>{student.Year}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleEdit(student)} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Edit</button>
                        <button onClick={() => handleDelete(student.Student_ID)} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
