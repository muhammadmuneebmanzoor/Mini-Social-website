'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { PostCard } from '@/components/PostCard';
import { CreatePost } from '@/components/CreatePost';

interface PostData {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  createdAt: any;
}

export default function Home() {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PostData[];
      setPosts(postsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="pb-20">
      <CreatePost />
      
      <div className="space-y-6">
        {loading ? (
          <div className="text-center text-gray-500 py-10">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="text-center text-gray-500 py-10">No posts yet. Be the first to post!</div>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
}
