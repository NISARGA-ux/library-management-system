"use client";
import { useState, useEffect } from 'react';

export default function IssueBookPage() {
  const [formData, setFormData] = useState({
    Student_ID: '', Book_ID: '', Issue_Date: new Date().toISOString().split('T')[0], Due_Date: ''
  });
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      const data = await res.json();
      setIssues(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        alert('Book Issued successfully!');
        setFormData({ ...formData, Student_ID: '', Book_ID: '', Due_Date: '' });
        fetchIssues();
      } else {
        alert(data.error || 'Failed to issue book');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1 className="page-title">Issue Book</h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 className="section-title">New Issue form</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Student ID</label>
              <input required type="text" name="Student_ID" className="form-input" value={formData.Student_ID} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Book ID</label>
              <input required type="text" name="Book_ID" className="form-input" value={formData.Book_ID} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Issue Date</label>
              <input required type="date" name="Issue_Date" className="form-input" value={formData.Issue_Date} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input required type="date" name="Due_Date" className="form-input" value={formData.Due_Date} onChange={handleChange} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Submit Issue Record</button>
        </form>
      </div>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem' }}>Loading recent issues...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Student</th>
                <th>Book</th>
                <th>Issue/Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {issues.slice(0, 5).map((issue) => (
                <tr key={issue.Issue_ID}>
                  <td><span className="badge badge-warning">{issue.Issue_ID.split('-')[1]}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{issue.StudentName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)'}}>{issue.Student_ID}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{issue.BookTitle}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)'}}>{issue.Book_ID}</div>
                  </td>
                  <td>
                    <div>Issued: {issue.Issue_Date}</div>
                    <div style={{ color: 'var(--danger)' }}>Due: {issue.Due_Date}</div>
                  </td>
                  <td>
                    {issue.Return_Date ? (
                      <span className="badge badge-success">Returned</span>
                    ) : (
                      <span className="badge badge-warning">Active</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
