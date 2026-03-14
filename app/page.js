"use client";
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/reports')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch stats');
        return res.json();
      })
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div>
      <h1 className="page-title">Library Overview</h1>
      
      <div className="dashboard-grid">
        <div className="card stat-card">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-info">
            <div className="value">{stats.totalStudents}</div>
            <div className="label">Total Students</div>
          </div>
        </div>
        
        <div className="card stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <div className="value">{stats.totalBooks}</div>
            <div className="label">Total Book Copies</div>
          </div>
        </div>
        
        <div className="card stat-card">
          <div className="stat-icon">📤</div>
          <div className="stat-info">
            <div className="value">{stats.totalIssuedBooks}</div>
            <div className="label">Books Issued Currently</div>
          </div>
        </div>
        
        <div className="card stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <div className="value">{stats.overdueBooks}</div>
            <div className="label">Overdue Returns</div>
          </div>
        </div>
        
        <div className="card stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <div className="value">₹{stats.totalFines}</div>
            <div className="label">Total Fines Collected</div>
          </div>
        </div>
      </div>
      
      <div className="card" style={{ marginTop: '2rem' }}>
        <h2 className="section-title">Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <a href="/issue" className="btn btn-primary">Issue a Book</a>
          <a href="/return" className="btn btn-outline">Return a Book</a>
          <a href="/students" className="btn btn-outline">Manage Students</a>
        </div>
      </div>
    </div>
  );
}
