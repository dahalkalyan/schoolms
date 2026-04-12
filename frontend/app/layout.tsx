// frontend/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'SchoolMS — School Management System',
  description: 'Manage schools, students, staff, and generate ID cards',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Sidebar />
          <div className="main-layout">
            <TopBar />
            <main className="main-content animate-in">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
