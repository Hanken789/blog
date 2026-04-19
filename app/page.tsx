import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';

export default function Home() {
  const posts = getAllPosts().slice(0, 5);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-16 sm:py-24">
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mb-6">
          记录思考，<span className="text-amber-600 dark:text-amber-400">分享成长</span>
        </h1>
        <p className="text-lg sm:text-xl text-stone-600 dark:text-stone-400 max-w-2xl mx-auto leading-relaxed">
          这里是我的个人博客，记录技术探索、生活感悟和持续学习的过程。
        </p>
      </section>

      {/* Recent Posts */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            最新文章
          </h2>
          <Link 
            href="/blog" 
            className="text-sm font-medium text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
          >
            查看全部 →
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-lg">
            <p className="text-stone-500 dark:text-stone-400">还没有文章，去管理后台创建第一篇吧</p>
            <Link 
              href="/admin" 
              className="inline-block mt-4 text-amber-600 dark:text-amber-400 hover:underline"
            >
              去创建 →
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {posts.map((post) => (
              <article 
                key={post.slug}
                className="group border-b border-stone-200 dark:border-stone-800 pb-8 last:border-0"
              >
                <Link href={`/blog/${post.slug}`}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-3">
                    <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {post.title}
                    </h3>
                    <time className="text-sm text-stone-500 dark:text-stone-500 font-mono">
                      {new Date(post.date).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </time>
                  </div>
                  <p className="text-stone-600 dark:text-stone-400 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span 
                          key={tag}
                          className="text-xs px-2 py-1 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}