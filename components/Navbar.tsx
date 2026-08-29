'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from './AuthContext';
import { UserCircle, LogOut, Home, MessageSquarePlus } from 'lucide-react';
import { AuthModal } from './AuthModal';

export const Navbar = () => {
  const { profile, signOut } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <>
      <nav className="flex justify-between items-center bg-white border-2 border-black rounded-2xl px-6 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-40 relative">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
          </div>
          <span className="font-bold text-xl tracking-tight uppercase text-black">SocialMini</span>
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden sm:block bg-gray-100 px-4 py-2 rounded-full text-sm font-medium border border-gray-200">Search for inspiration...</div>
          <div className="flex gap-2 sm:gap-4 items-center">
            <Link href="/" className="w-10 h-10 bg-indigo-100 rounded-full border border-indigo-200 flex items-center justify-center text-indigo-600 hover:bg-indigo-200 transition-colors">
              <Home className="w-5 h-5" />
            </Link>
            {profile ? (
              <>
                <Link href={`/profile/${profile.uid}`} className="w-10 h-10 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
                  <UserCircle className="w-5 h-5" />
                </Link>
                <button onClick={signOut} className="w-10 h-10 bg-red-100 rounded-full border border-red-200 flex items-center justify-center text-red-600 hover:bg-red-200 transition-colors" title="Sign Out">
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="bg-black text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>
      
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
};
