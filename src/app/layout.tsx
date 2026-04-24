import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'HR Workflow Designer | Tredence Studio',
  description:
    'A visual workflow designer for HR processes — onboarding, leave approval, document verification. Built with React Flow, TypeScript, and a registry-driven architecture.',
  keywords: ['HR', 'Workflow', 'Designer', 'React Flow', 'TypeScript'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'text-sm',
              style: {
                borderRadius: '12px',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
