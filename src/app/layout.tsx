import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'Teamployee',
  description: 'Manage employee shifts',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
