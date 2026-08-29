'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const CommentSection = ({ postId }: { postId: string }) => {
  const { profile } = useAuth();
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newComment.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'posts', postId, 'comments'), {
        authorId: profile.uid,
        authorName: profile.displayName,
        authorPhoto: profile.photoURL,
        content: newComment.trim(),
        createdAt: serverTimestamp(),
      });
      // Increment comment count on the post
      await updateDoc(doc(db, 'posts', postId), {
        commentsCount: increment(1)
      });
      setNewComment('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {profile && (
        <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
          <Image 
            src={profile.photoURL} 
            alt={profile.displayName} 
            width={32} 
            height={32} 
            className="rounded-full w-8 h-8 bg-gray-100 flex-shrink-0"
          />
          <div className="flex-1 flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-200 focus-within:border-indigo-400 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 bg-transparent px-4 py-2 outline-none text-sm"
            />
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="px-4 text-white bg-black disabled:bg-gray-400 hover:bg-gray-800 transition-colors flex items-center justify-center font-bold text-xs"
            >
              Post
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <Link href={`/profile/${comment.authorId}`} className="flex-shrink-0">
              <Image 
                src={comment.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.authorId}`} 
                alt={comment.authorName} 
                width={32} 
                height={32} 
                className="rounded-full bg-gray-100 hover:opacity-80 transition-opacity"
              />
            </Link>
            <div className="flex-1 bg-white border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-2xl rounded-tl-none p-3 text-sm">
              <div className="flex items-center gap-2 mb-1">
                <Link href={`/profile/${comment.authorId}`} className="font-bold text-gray-900 hover:underline">
                  {comment.authorName}
                </Link>
                <span className="text-gray-400 text-[10px]">
                  {comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate()) : 'now'}
                </span>
              </div>
              <p className="text-gray-800">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
