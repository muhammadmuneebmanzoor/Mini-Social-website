'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot, setDoc, deleteDoc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from '@/components/AuthContext';
import { PostCard } from '@/components/PostCard';
import { UserPlus, UserMinus, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function ProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const { user: currentUser } = useAuth();
  
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch user profile
    const fetchProfile = async () => {
      const docRef = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };
    fetchProfile();
  }, [userId]);

  useEffect(() => {
    // Check if following
    if (currentUser && currentUser.uid !== userId) {
      const followRef = doc(db, 'followers', `${currentUser.uid}_${userId}`);
      getDoc(followRef).then(snap => {
        setIsFollowing(snap.exists());
      });
    }
  }, [currentUser, userId]);

  useEffect(() => {
    // Fetch user posts
    const q = query(
      collection(db, 'posts'),
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [userId]);

  const handleFollow = async () => {
    if (!currentUser) return;
    const followRef = doc(db, 'followers', `${currentUser.uid}_${userId}`);
    const currentUserRef = doc(db, 'users', currentUser.uid);
    const targetUserRef = doc(db, 'users', userId);

    if (isFollowing) {
      await deleteDoc(followRef);
      await updateDoc(currentUserRef, { followingCount: increment(-1) });
      await updateDoc(targetUserRef, { followersCount: increment(-1) });
      setProfile((prev: any) => ({ ...prev, followersCount: Math.max(0, (prev.followersCount || 1) - 1) }));
      setIsFollowing(false);
    } else {
      await setDoc(followRef, { followerId: currentUser.uid, followingId: userId });
      await updateDoc(currentUserRef, { followingCount: increment(1) });
      await updateDoc(targetUserRef, { followersCount: increment(1) });
      setProfile((prev: any) => ({ ...prev, followersCount: (prev.followersCount || 0) + 1 }));
      setIsFollowing(true);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-500">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="text-center py-20 text-gray-500">User not found</div>;
  }

  return (
    <div className="pb-20">
      <div className="bg-white p-6 sm:p-8 border-2 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-indigo-600 border-b-2 border-black"></div>
        <div className="relative z-10 mt-8">
          <Image
            src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.id}`}
            alt={profile.displayName}
            width={120}
            height={120}
            className="rounded-full w-28 h-28 mx-auto bg-white border-4 border-white shadow-[0_0_0_2px_rgba(0,0,0,1)] mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-900">{profile.displayName}</h1>
          <p className="text-gray-500 text-sm mb-4">{profile.bio}</p>
          
          <div className="flex justify-center items-center gap-6 mb-6 pt-4 border-t border-gray-100">
            <div className="text-center w-20">
              <div className="font-bold text-xl text-gray-900">{posts.length}</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Posts</div>
            </div>
            <div className="text-center w-20">
              <div className="font-bold text-xl text-gray-900">{profile.followersCount || 0}</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Followers</div>
            </div>
            <div className="text-center w-20">
              <div className="font-bold text-xl text-gray-900">{profile.followingCount || 0}</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Following</div>
            </div>
          </div>

          {currentUser && currentUser.uid !== userId && (
            <button
              onClick={handleFollow}
              className={`flex justify-center items-center gap-2 mx-auto w-full max-w-xs py-2 rounded-xl font-bold transition-colors ${
                isFollowing 
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent' 
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {isFollowing ? (
                <><UserMinus className="w-4 h-4" /> Unfollow</>
              ) : (
                <><UserPlus className="w-4 h-4" /> Follow</>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 px-2">Posts by {profile.displayName}</h2>
        {posts.length === 0 ? (
          <div className="text-center text-gray-500 py-10 bg-white rounded-2xl border border-gray-100">
            No posts yet.
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
}
