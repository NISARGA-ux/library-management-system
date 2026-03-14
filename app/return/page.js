"use client";
import { useState, useEffect } from 'react';

export default function ReturnBookPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      const data = await res.json();
      // Filter only unreturned books
      setIssues(data.filter(issue => !issue.Return_Date));
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReturn = async (issueId, dueDate) => {
    const returnDate = prompt("Enter Return Date (YYYY-MM-DD):", today);
    if (!returnDate) return;

    try {
      const res = await fetch(`/api/issues/${issueId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Return_Date: returnDate })
      });
      const data = await res.json();
      
      if (res.ok) {
        if (data.Fine > 0) {
          alert(`Book returned! Late fine applied: ₹${data.Fine}`);
        } else {
          alert('Book returned successfully! No fine.');
        }
        fetchIssues();
      } else {
        alert(data.error || 'Failed to return book');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredIssues = issues.filter(issue => 
    issue.StudentName.toLowerCase().includes(search.toLowerCase()) || 
    issue.BookTitle.toLowerCase().includes(search.toLowerCase()) ||
    issue.Issue_ID.includes(search)
  );

  return (
    <div>
      <div className="page-actions">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Return Book</h1>
        <input
          type="text"
          placeholder="Search by student or book name..."
          className="form-input search-bar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card">
        <h2 className="section-title">Active Issued Books</h2>
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '2rem' }}>Loading active issues...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Issue ID</th>
                  <th>Student Info</th>
                  <th>Book Info</th>
                  <th>Dates</th>
                  <th>Late Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIssues.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center' }}>No active issues found</td></tr>
                ) : (
                  filteredIssues.map((issue) => {
                    const isLate = new Date(today) > new Date(issue.Due_Date);
                    return (
                      <tr key={issue.Issue_ID}>
                        <td>{issue.Issue_ID.split('-')[1]}</td>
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
                          <div style={{ color: isLate ? 'var(--danger)' : 'var(--text-main)' }}>Due: {issue.Due_Date}</div>
                        </td>
                        <td>
                          {isLate ? (
                            <span className="badge badge-danger">Overdue</span>
                          ) : (
                            <span className="badge badge-success">On Time</span>
                          )}
                        </td>
                        <td>
                          <button onClick={() => handleReturn(issue.Issue_ID, issue.Due_Date)} className="btn btn-primary">
                            Process Return
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
