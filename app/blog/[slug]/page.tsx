import { notFound } from 'next/navigation';
import { getPostBySlug, getAllPosts, markdownToHtml } from '@/lib/posts';
import { CommentSection } from '@/components/CommentSection';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  
  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: `${post.title} | My Blog`,
    description: post.excerpt,
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const contentHtml = await markdownToHtml(post.content);

  return (
    <article className="max-w-3xl mx-auto">
      {/* Post Header */}
      <header className="mb-12 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 dark:text-stone-100 mb-6 leading-tight">
          {post.title}
        </h1>
        <div className="flex items-center justify-center gap-4 text-sm text-stone-500 dark:text-stone-400">
          <time dateTime={post.date} className="font-mono">
            {new Date(post.date).toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </time>
          {post.tags.length > 0 && (
            <>
              <span>·</span>
              <div className="flex gap-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-amber-600 dark:text-amber-400">
                    #{tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Post Content */}
      <div 
        className="prose prose-stone dark:prose-invert prose-lg max-w-none
          prose-headings:font-serif prose-headings:font-semibold
          prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
          prose-p:leading-relaxed prose-p:mb-6
          prose-a:text-amber-600 prose-a:no-underline hover:prose-a:underline
          prose-blockquote:border-l-amber-500 prose-blockquote:bg-stone-100 dark:prose-blockquote:bg-stone-900 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r
          prose-code:text-amber-600 dark:prose-code:text-amber-400 prose-code:bg-stone-100 dark:prose-code:bg-stone-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
          prose-pre:bg-stone-900 prose-pre:text-stone-100
          prose-img:rounded-lg prose-img:shadow-lg
          prose-hr:border-stone-200 dark:prose-hr:border-stone-800"
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />

      {/* Comments - Uncomment after configuring Giscus */}
      {/* <div className="mt-16 pt-8 border-t border-stone-200 dark:border-stone-800">
        <CommentSection />
      </div> */}
    </article>
  );
}