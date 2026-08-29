'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { CommentSection } from './CommentSection';

export const PostCard = ({ post }: { post: any }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    if (user) {
      const likeRef = doc(db, 'likes', `${post.id}_${user.uid}`);
      getDoc(likeRef).then((docSnap) => {
        setIsLiked(docSnap.exists());
      });
    }
  }, [post.id, user]);

  const handleLike = async () => {
    if (!user) return; // Should show a sign in prompt in a real app
    const likeRef = doc(db, 'likes', `${post.id}_${user.uid}`);
    
    if (isLiked) {
      await deleteDoc(likeRef);
      setIsLiked(false);
      setLikesCount((prev: number) => prev - 1);
    } else {
      await setDoc(likeRef, {
        postId: post.id,
        userId: user.uid,
      });
      setIsLiked(true);
      setLikesCount((prev: number) => prev + 1);
    }
  };

  return (
    <div className="bg-white border-2 border-black rounded-3xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col mb-6">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href={`/profile/${post.authorId}`}>
            <Image 
              src={post.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.authorId}`} 
              alt={post.authorName}
              width={32}
              height={32}
              className="rounded-full bg-indigo-500 hover:opacity-80 transition-opacity"
            />
          </Link>
          <div className="flex flex-col">
            <Link href={`/profile/${post.authorId}`} className="text-xs font-bold text-gray-900 hover:underline">
              {post.authorName}
            </Link>
            <span className="text-[10px] text-gray-400">
              {post.createdAt?.toDate ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
            </span>
          </div>
        </div>
        <div className="text-gray-400">•••</div>
      </div>
      
      <div className="p-4 flex flex-col gap-3">
        <p className="text-sm leading-snug text-gray-800 whitespace-pre-wrap">
          {post.content}
        </p>
        <div className="flex items-center gap-4 mt-2">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-1 cursor-pointer transition-colors ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
          >
            <span className="text-xl">{isLiked ? '❤️' : '🤍'}</span>
            <span className="text-xs font-bold">{likesCount}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1 cursor-pointer text-gray-500 hover:text-blue-500 transition-colors"
          >
            <span className="text-xl">💬</span>
            <span className="text-xs font-bold">{post.commentsCount || 0}</span>
          </button>
          <div className="ml-auto">
            <span className="text-xl cursor-pointer text-gray-400 hover:text-gray-600">🔖</span>
          </div>
        </div>
      </div>

      {showComments && (
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <CommentSection postId={post.id} />
        </div>
      )}
    </div>
  );
};
