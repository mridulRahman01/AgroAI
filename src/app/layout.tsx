import type { Metadata } from 'next';
import '../styles/tailwind.css';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import ChashiChatbot from '@/components/ChashiChatbot';

export const metadata: Metadata = {
  title: 'AgroGuard AI — AI-Powered Crop Disease Detection',
  description: 'Detect crop diseases instantly with AI. Get treatment recommendations in Bangla. Protect your harvest with AgroGuard AI.',
  keywords: 'crop disease detection, AI agriculture, Bangladesh farming, rice blast, pest control',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
</head>
      <body className="font-sans antialiased bg-green-50 min-h-screen">
        <AuthProvider>
          {children}
          <ChashiChatbot />
          <Toaster
            position="top-right"
            expand={false}
            richColors
            closeButton
            duration={4000}
            toastOptions={{
              classNames: {
                toast: 'toast-animated',
                title: 'toast-title',
                description: 'toast-description',
                actionButton: 'toast-action-btn',
                closeButton: 'toast-close-btn',
                success: 'toast-success',
                error: 'toast-error',
                warning: 'toast-warning',
                info: 'toast-info',
              },
              style: {
                fontFamily: 'DM Sans, sans-serif',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}