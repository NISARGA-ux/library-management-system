"use client";
import { useState, useEffect } from 'react';

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    Book_ID: '', Title: '', Author: '', Publisher: '', Category: '', Copies_Available: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, [search]);

  const fetchBooks = async () => {
    try {
      const res = await fetch(`/api/books${search ? `?q=${search}` : ''}`);
      const data = await res.json();
      setBooks(data);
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
    const url = isEditing ? `/api/books/${formData.Book_ID}` : '/api/books';
    const method = isEditing ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        fetchBooks();
        setShowForm(false);
        setFormData({ Book_ID: '', Title: '', Author: '', Publisher: '', Category: '', Copies_Available: '' });
        setIsEditing(false);
      } else {
        const err = await res.json();
        alert(err.error || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (book) => {
    setFormData(book);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    try {
      const res = await fetch(`/api/books/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchBooks();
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
        <h1 className="page-title" style={{ marginBottom: 0 }}>Books Catalog</h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search books..."
            className="form-input search-bar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setIsEditing(false); setFormData({ Book_ID: '', Title: '', Author: '', Publisher: '', Category: '', Copies_Available: '' }); }}>
            {showForm ? 'Cancel' : '+ Add Book'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 className="section-title">{isEditing ? 'Edit Book' : 'Add New Book'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Book ID</label>
                <input required type="text" name="Book_ID" className="form-input" value={formData.Book_ID} onChange={handleInputChange} disabled={isEditing} />
              </div>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input required type="text" name="Title" className="form-input" value={formData.Title} onChange={handleInputChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Author</label>
                <input required type="text" name="Author" className="form-input" value={formData.Author} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Publisher</label>
                <input required type="text" name="Publisher" className="form-input" value={formData.Publisher} onChange={handleInputChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <input required type="text" name="Category" className="form-input" value={formData.Category} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Copies Available</label>
                <input required type="number" min="0" name="Copies_Available" className="form-input" value={formData.Copies_Available} onChange={handleInputChange} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">{isEditing ? 'Update Book' : 'Save Book'}</button>
          </form>
        </div>
      )}

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem' }}>Loading books...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title & Author</th>
                <th>Category</th>
                <th>Copies</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No books found</td></tr>
              ) : (
                books.map((book) => (
                  <tr key={book.Book_ID}>
                    <td>{book.Book_ID}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{book.Title}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>by {book.Author}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Pub: {book.Publisher}</div>
                    </td>
                    <td>
                      <span className="badge badge-warning">{book.Category}</span>
                    </td>
                    <td>
                      <strong style={{ color: book.Copies_Available > 0 ? 'var(--secondary)' : 'var(--danger)' }}>
                        {book.Copies_Available}
                      </strong> available
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleEdit(book)} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Edit</button>
                        <button onClick={() => handleDelete(book.Book_ID)} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Del</button>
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
