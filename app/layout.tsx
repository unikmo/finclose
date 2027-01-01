import type { Metadata } from 'next';
import './globals.css';
import './service-start.css';
import './account-first.css';
import './payroll-onboarding.css';
import './payroll-v028-polish.css';
import './firm-portfolio.css';
import './prepare.css';
import SiteFooter from './site-footer';
import { sourceSans, sourceSerif } from './fonts';

export const metadata: Metadata = {
  metadataBase: new URL('https://finbuks.com'),
  title: {
    default: 'Finbuks — AI Month-End Prep Layer for EU Accounting',
    template: '%s | Finbuks'
  },
  description: 'The AI Month-End Prep Layer for EU Accounting. You or your accountant review only the exceptions and sign off.',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    shortcut: '/icon.png',
    apple: '/brand/finbuks-icon-approved.png'
  },
  openGraph: {
    siteName: 'Finbuks',
    type: 'website',
    locale: 'en_US'
  },
  twitter: {
    card: 'summary_large_image'
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${sourceSans.variable}`}>
      <body className={sourceSans.className}>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
