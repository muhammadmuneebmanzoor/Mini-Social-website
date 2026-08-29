'use client';

import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { Send } from 'lucide-react';
import Image from 'next/image';

export const CreatePost = () => {
  const { profile } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  if (!profile) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Join the conversation</h3>
        <p className="text-gray-500 mt-1">Sign in to post and interact with others.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'posts'), {
        authorId: profile.uid,
        authorName: profile.displayName,
        authorPhoto: profile.photoURL,
        content: content.trim(),
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
      });
      setContent('');
      toast.success('Posted successfully!');
    } catch (error: any) {
      toast.error('Failed to post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-black rounded-3xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-start gap-4 mb-6">
      <div className="flex-shrink-0">
        <Image 
          src={profile.photoURL} 
          alt={profile.displayName} 
          width={48} 
          height={48} 
          className="rounded-full bg-gray-100 border border-gray-200"
        />
      </div>
      <form onSubmit={handleSubmit} className="flex-1">
        <h4 className="font-bold text-lg mb-2">Share your story</h4>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind? Use #BuildInPublic to get featured!"
          className="w-full bg-gray-50 rounded-xl p-3 border border-gray-200 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 resize-none outline-none transition-all text-sm mb-2"
          rows={3}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="px-6 py-2 bg-black text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            Create Post
          </button>
        </div>
      </form>
    </div>
  );
};
