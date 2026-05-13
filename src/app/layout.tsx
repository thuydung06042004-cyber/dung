import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import ChatWidget from '@/components/ChatWidget';
import VerticalToolbar from '@/components/VerticalToolbar';
import { Toaster } from 'react-hot-toast';

const beVietnamPro = Be_Vietnam_Pro({ 
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '700', '900'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KittyEnglish | Hệ Thống Học Tiếng Anh Thông Minh',
  description: 'Hệ thống học tiếng Anh chuyên sâu giúp học sinh bứt phá điểm số và làm chủ kỹ năng.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="light" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className={`${beVietnamPro.className} antialiased`}>
        <CartProvider>
          <Toaster 
            position="top-center"
            toastOptions={{
              style: {
                border: '2px solid black',
                borderRadius: '0px',
                boxShadow: '4px 4px 0 0 #000',
                fontWeight: '900',
                padding: '16px',
                color: '#000',
              },
              success: {
                style: {
                  background: '#10B981', // green-500
                  color: '#fff',
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#10B981',
                },
              },
              error: {
                style: {
                  background: '#EF4444', // red-500
                  color: '#fff',
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#EF4444',
                },
              },
            }}
          />
          <div className="noise-overlay"></div>
          {children}
          <ChatWidget />
          <VerticalToolbar />
        </CartProvider>
      </body>
    </html>
  );
}
