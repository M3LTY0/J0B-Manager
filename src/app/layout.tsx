import type { Metadata } from 'next';

import './globals.css';
import { AuthProvider } from '@/lib/AuthProvider';
import { NavBar } from '@/components/NavBar';

export const metadata: Metadata = {
  title: 'Teamployee',
  description: 'Manage employee shifts',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col">
        <AuthProvider>
          <NavBar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
