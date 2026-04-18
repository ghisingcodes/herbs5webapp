'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, where, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

interface DiscussionPost {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorEmail: string;
  authorType: string;
  createdAt: Date;
  replies: Reply[];
}

interface Reply {
  id: string;
  content: string;
  authorName: string;
  authorEmail: string;
  authorType: string;
  createdAt: Date;
}

export default function DiscussionPage() {
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState('');
  const [userNickname, setUserNickname] = useState('');
  const [userType, setUserType] = useState('');
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingPost, setEditingPost] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Helper function to get display name
  const getDisplayName = (authorName: string, authorType: string) => {
    // For 관계자 userType, show the original name (shop name)
    if (authorType === '관계자') {
      return authorName;
    }
    // For other userTypes, we need to get the nickname from the stored data
    // This will be handled in the display logic
    return authorName;
  };

  // Fetch user data and posts
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        // Fetch user details from Users collection
        try {
          const userQuery = query(collection(db, 'Users'), where('email', '==', user.email));
          const userSnapshot = await getDocs(userQuery);
          if (!userSnapshot.empty) {
            const userData = userSnapshot.docs[0].data();
            setUserName(userData.name || '');
            setUserNickname(userData.nickname || '');
            setUserType(userData.userType || '');
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setUserName('');
        setUserNickname('');
        setUserType('');
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch discussion posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const postsQuery = query(collection(db, 'Discussion'), orderBy('createdAt', 'desc'));
        const postsSnapshot = await getDocs(postsQuery);
        const postsData: DiscussionPost[] = [];
        
        postsSnapshot.forEach((doc) => {
          const data = doc.data();
          // Convert replies timestamps to Date objects
          const replies = (data.replies || []).map((reply: any) => ({
            ...reply,
            createdAt: reply.createdAt?.toDate ? reply.createdAt.toDate() : new Date(reply.createdAt)
          }));
          
          postsData.push({
            id: doc.id,
            title: data.title,
            content: data.content,
            authorName: data.authorName,
            authorEmail: data.authorEmail,
            authorType: data.authorType,
            createdAt: data.createdAt?.toDate() || new Date(),
            replies: replies
          });
        });
        
        setPosts(postsData);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Create new post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPostTitle.trim() || !newPostContent.trim()) return;

    try {
      // Use nickname for non-관계자 users, shop name for 관계자
      const displayName = userType === '관계자' ? userName : (userNickname || userName);
      
      const newPost = {
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
        authorName: displayName,
        authorEmail: user.email,
        authorType: userType,
        createdAt: new Date(),
        replies: []
      };

      await addDoc(collection(db, 'Discussion'), newPost);
      
      // Reset form and refresh posts
      setNewPostTitle('');
      setNewPostContent('');
      setShowNewPostForm(false);
      
      // Refresh posts
      const postsQuery = query(collection(db, 'Discussion'), orderBy('createdAt', 'desc'));
      const postsSnapshot = await getDocs(postsQuery);
      const postsData: DiscussionPost[] = [];
      
      postsSnapshot.forEach((doc) => {
        const data = doc.data();
        // Convert replies timestamps to Date objects
        const replies = (data.replies || []).map((reply: any) => ({
          ...reply,
          createdAt: reply.createdAt?.toDate ? reply.createdAt.toDate() : new Date(reply.createdAt)
        }));
        
        postsData.push({
          id: doc.id,
          title: data.title,
          content: data.content,
          authorName: data.authorName,
          authorEmail: data.authorEmail,
          authorType: data.authorType,
          createdAt: data.createdAt?.toDate() || new Date(),
          replies: replies
        });
      });
      
      setPosts(postsData);
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  // Add reply
  const handleAddReply = async (postId: string) => {
    if (!user || !replyContent.trim()) return;

    try {
      // Use nickname for non-관계자 users, shop name for 관계자
      const displayName = userType === '관계자' ? userName : (userNickname || userName);
      
      const newReply = {
        id: Date.now().toString(), // Simple ID for now
        content: replyContent.trim(),
        authorName: displayName,
        authorEmail: user.email,
        authorType: userType,
        createdAt: new Date()
      };

      const postRef = doc(db, 'Discussion', postId);
      const post = posts.find(p => p.id === postId);
      if (post) {
        const updatedReplies = [...post.replies, newReply];
        await updateDoc(postRef, { replies: updatedReplies });
        
        // Update local state
        setPosts(posts.map(p => 
          p.id === postId 
            ? { ...p, replies: updatedReplies }
            : p
        ));
        
        setReplyContent('');
        setReplyingTo(null);
      }
    } catch (error) {
      console.error('Error adding reply:', error);
    }
  };

  // Edit post
  const handleEditPost = async (postId: string) => {
    if (!editTitle.trim() || !editContent.trim()) return;

    try {
      const postRef = doc(db, 'Discussion', postId);
      await updateDoc(postRef, {
        title: editTitle.trim(),
        content: editContent.trim()
      });

      // Update local state
      setPosts(posts.map(p => 
        p.id === postId 
          ? { ...p, title: editTitle.trim(), content: editContent.trim() }
          : p
      ));

      setEditingPost(null);
      setEditTitle('');
      setEditContent('');
    } catch (error) {
      console.error('Error editing post:', error);
    }
  };

  // Delete post
  const handleDeletePost = async (postId: string) => {
    if (!confirm('정말로 이 게시글을 삭제하시겠습니까?')) return;

    try {
      await deleteDoc(doc(db, 'Discussion', postId));
      setPosts(posts.filter(p => p.id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  // Delete reply
  const handleDeleteReply = async (postId: string, replyId: string) => {
    if (!confirm('정말로 이 댓글을 삭제하시겠습니까?')) return;

    try {
      const postRef = doc(db, 'Discussion', postId);
      const post = posts.find(p => p.id === postId);
      if (post) {
        const updatedReplies = post.replies.filter(r => r.id !== replyId);
        await updateDoc(postRef, { replies: updatedReplies });
        
        setPosts(posts.map(p => 
          p.id === postId 
            ? { ...p, replies: updatedReplies }
            : p
        ));
      }
    } catch (error) {
      console.error('Error deleting reply:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              🏠 홈으로
            </button>
            <h1 className="text-2xl font-bold text-gray-800">자유계시판</h1>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* New Post Button */}
        {user && (
          <div className="mb-6">
            <button
              onClick={() => setShowNewPostForm(!showNewPostForm)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              {showNewPostForm ? '게시글 작성 취소' : '새 게시글 작성'}
            </button>
          </div>
        )}

        {/* New Post Form */}
        {showNewPostForm && user && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">새 게시글 작성</h2>
            <form onSubmit={handleCreatePost}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">제목</label>
                <input
                  type="text"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="게시글 제목을 입력하세요"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">내용</label>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  rows={5}
                  placeholder="게시글 내용을 입력하세요"
                  required
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewPostForm(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  게시글 작성
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Posts List */}
        <div className="space-y-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow-md p-6">
              {/* Post Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{post.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>작성자: {post.authorType === '관계자' ? post.authorName : (post.authorName || '사용자')}</span>
                    <span>작성일: {post.createdAt.toLocaleDateString('ko-KR')}</span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {post.authorType === '관계자' ? '관계자' : post.authorType}
                    </span>
                  </div>
                </div>
                
                {/* Edit/Delete buttons for post author */}
                {user && user.email === post.authorEmail && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingPost(post.id);
                        setEditTitle(post.title);
                        setEditContent(post.content);
                      }}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      삭제
                    </button>
                  </div>
                )}
              </div>

              {/* Post Content */}
              {editingPost === post.id ? (
                <div className="mb-4">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    rows={4}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditingPost(null);
                        setEditTitle('');
                        setEditContent('');
                      }}
                      className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => handleEditPost(post.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      저장
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>
              )}

              {/* Replies Section */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-800 mb-3">댓글 ({post.replies.length})</h4>
                
                {/* Reply Form - For all logged-in users */}
                {user && (
                  <div className="mb-4">
                    {replyingTo === post.id ? (
                      <div className="flex gap-2">
                        <textarea
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                          rows={2}
                          placeholder="댓글을 입력하세요"
                        />
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleAddReply(post.id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                          >
                            댓글 작성
                          </button>
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyContent('');
                            }}
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReplyingTo(post.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        댓글 작성
                      </button>
                    )}
                  </div>
                )}

                {/* Replies List */}
                <div className="space-y-3">
                  {post.replies.map((reply) => (
                    <div key={reply.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-800">{reply.authorType === '관계자' ? reply.authorName : (reply.authorName || '사용자')}</span>
                          <span className="text-sm text-gray-600">
                           {reply.createdAt instanceof Date 
                             ? reply.createdAt.toLocaleDateString('ko-KR')
                             : new Date(reply.createdAt).toLocaleDateString('ko-KR')
                           }
                         </span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                            {reply.authorType === '관계자' ? '관계자' : reply.authorType}
                          </span>
                        </div>
                        
                        {/* Delete button for reply author */}
                        {user && user.email === reply.authorEmail && (
                          <button
                            onClick={() => handleDeleteReply(post.id, reply.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                      <p className="text-gray-700">{reply.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Posts Message */}
        {posts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">💬</div>
            <h3 className="text-xl font-medium text-gray-600 mb-2">아직 게시글이 없습니다</h3>
            <p className="text-gray-500">첫 번째 게시글을 작성해보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}
