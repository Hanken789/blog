'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  content: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    excerpt: '',
    tags: '',
    content: '',
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts');
      const data = await res.json();
      setPosts(data.posts);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    try {
      const url = editingPost ? `/api/posts/${editingPost.slug}` : '/api/posts';
      const method = editingPost ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Trigger revalidation
        await fetch('/api/revalidate?path=/blog', { method: 'POST' });
        if (editingPost) {
          await fetch(`/api/revalidate?path=/blog/${editingPost.slug}`, { method: 'POST' });
        }
        
        setFormData({ slug: '', title: '', excerpt: '', tags: '', content: '' });
        setEditingPost(null);
        fetchPosts();
        router.refresh();
      }
    } catch (error) {
      console.error('Failed to save post:', error);
    }
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setFormData({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      tags: post.tags.join(', '),
      content: post.content,
    });
  };

  const handleDelete = async (slug: string) => {
    if (!confirm('确定要删除这篇文章吗？')) return;
    
    try {
      const res = await fetch(`/api/posts/${slug}`, { method: 'DELETE' });
      if (res.ok) {
        await fetch('/api/revalidate?path=/blog', { method: 'POST' });
        fetchPosts();
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  const handleNew = () => {
    setEditingPost(null);
    setFormData({ slug: '', title: '', excerpt: '', tags: '', content: '' });
  };

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">
          文章管理
        </h1>
        <button
          onClick={handleNew}
          className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
        >
          新建文章
        </button>
      </div>

      {/* Post List */}
      <div className="border border-stone-200 dark:border-stone-800 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100 dark:bg-stone-900">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700 dark:text-stone-300">标题</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700 dark:text-stone-300">日期</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-stone-700 dark:text-stone-300">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
            {posts.map((post) => (
              <tr key={post.slug}>
                <td className="px-4 py-3 text-stone-900 dark:text-stone-100">{post.title}</td>
                <td className="px-4 py-3 text-sm text-stone-500 dark:text-stone-400">
                  {new Date(post.date).toLocaleDateString('zh-CN')}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => handleEdit(post)}
                    className="text-sm text-amber-600 hover:text-amber-700"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(post.slug)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSubmit} className="space-y-6 border-t border-stone-200 dark:border-stone-800 pt-8">
        <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
          {editingPost ? '编辑文章' : '新建文章'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
              URL 标识 (slug)
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="my-first-post"
              className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
              required
              disabled={!!editingPost}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
              标题
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="文章标题"
              className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
            摘要
          </label>
          <input
            type="text"
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            placeholder="简短描述文章内容"
            className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
            标签 (用逗号分隔)
          </label>
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            placeholder="技术, 生活, 随笔"
            className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
            正文 (Markdown)
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={20}
            placeholder="# 标题&#10;&#10;正文内容..."
            className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-mono text-sm"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
          >
            {editingPost ? '更新文章' : '发布文章'}
          </button>
          {editingPost && (
            <button
              type="button"
              onClick={handleNew}
              className="px-6 py-2 border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              取消
            </button>
          )}
        </div>
      </form>
    </div>
  );
}