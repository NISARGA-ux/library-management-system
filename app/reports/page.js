"use client";
import { useState, useEffect } from 'react';

export default function ReportsPage() {
  const [issues, setIssues] = useState([]);
  const [overdueBooks, setOverdueBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    Promise.all([
      fetch('/api/issues').then(res => res.json()),
      fetch('/api/reports/overdue').then(res => res.json())
    ]).then(([allIssuesData, overdueData]) => {
      setIssues(allIssuesData);
      setOverdueBooks(overdueData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const renderTable = (data) => (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Book</th>
            <th>Issue Date</th>
            <th>Return Date</th>
            <th>Fine</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan="6" style={{ textAlign: 'center' }}>No records found</td></tr>
          ) : (
            data.map(item => (
              <tr key={item.Issue_ID}>
                <td>
                  <div style={{ fontWeight: 500 }}>{item.StudentName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.Student_ID}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{item.BookTitle}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.Book_ID}</div>
                </td>
                <td>{item.Issue_Date}</td>
                <td>
                  {item.Return_Date ? item.Return_Date : <span style={{ color: 'var(--danger)' }}>Due: {item.Due_Date}</span>}
                </td>
                <td>
                  {item.Fine > 0 ? <strong style={{ color: 'var(--danger)' }}>₹{item.Fine}</strong> : '-'}
                </td>
                <td>
                  {item.Return_Date ? (
                    <span className="badge badge-success">Returned</span>
                  ) : new Date() > new Date(item.Due_Date) ? (
                    <span className="badge badge-danger">Overdue</span>
                  ) : (
                    <span className="badge badge-warning">Issued</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <h1 className="page-title">Library Reports</h1>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button 
          className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('all')}
        >
          All Issue History
        </button>
        <button 
          className={`btn ${activeTab === 'overdue' ? 'btn-danger' : 'btn-outline'}`}
          onClick={() => setActiveTab('overdue')}
        >
          Overdue Books Only
        </button>
      </div>

      <div className="card">
        <h2 className="section-title">
          {activeTab === 'all' ? 'Complete Issue History' : 'Currently Overdue Books'}
        </h2>
        
        {loading ? (
          <div>Loading reports...</div>
        ) : (
          renderTable(activeTab === 'all' ? issues : overdueBooks)
        )}
      </div>
    </div>
  );
}
