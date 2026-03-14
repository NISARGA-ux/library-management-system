import './globals.css';
import Sidebar from './Sidebar';

export const metadata = {
  title: 'Library Management System',
  description: 'Manage students, books, and issue records efficiently',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
