import type {Metadata} from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthContext';
import { Toaster } from 'react-hot-toast';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'SocialMini',
  description: 'A mini social media application with user profiles, posts, comments, and a like/follow system.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body className="bg-[#f4f4f5] text-[#18181b] font-sans antialiased min-h-screen flex flex-col p-4 sm:p-6" suppressHydrationWarning>
        <AuthProvider>
          <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col">
            <Navbar />
            <main className="flex-1 w-full mt-6">
              {children}
            </main>
          </div>
          <Toaster position="bottom-center" />
        </AuthProvider>
      </body>
    </html>
  );
}

