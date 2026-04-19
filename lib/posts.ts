import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import gfm from 'remark-gfm';

const postsDirectory = path.join(process.cwd(), 'content/posts');

export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  tags: string[];
  coverImage?: string;
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }
  
  const fileNames = fs.readdirSync(postsDirectory);
  const allPosts = fileNames
    .filter(fileName => fileName.endsWith('.md'))
    .map(fileName => {
      const slug = fileName.replace(/\.md$/, '');
      const fullPath = path.join(postsDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);

      return {
        slug,
        title: data.title || 'Untitled',
        date: data.date || new Date().toISOString(),
        excerpt: data.excerpt || content.slice(0, 200).replace(/#.*\n/g, '').trim() + '...',
        content,
        tags: data.tags || [],
        coverImage: data.coverImage,
      };
    })
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

  return allPosts;
}

export function getPostBySlug(slug: string): Post | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: data.title || 'Untitled',
    date: data.date || new Date().toISOString(),
    excerpt: data.excerpt || content.slice(0, 200).replace(/#.*\n/g, '').trim() + '...',
    content,
    tags: data.tags || [],
    coverImage: data.coverImage,
  };
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(gfm)
    .use(html, { allowDangerousHtml: true })
    .process(markdown);
  return result.toString();
}

export function createPost(slug: string, data: Omit<Post, 'slug' | 'content'>, content: string): void {
  if (!fs.existsSync(postsDirectory)) {
    fs.mkdirSync(postsDirectory, { recursive: true });
  }
  
  const filePath = path.join(postsDirectory, `${slug}.md`);
  const fileContent = matter.stringify(content, {
    title: data.title,
    date: data.date,
    excerpt: data.excerpt,
    tags: data.tags,
    coverImage: data.coverImage,
  });
  
  fs.writeFileSync(filePath, fileContent, 'utf8');
}

export function updatePost(slug: string, data: Partial<Post>, content?: string): void {
  const filePath = path.join(postsDirectory, `${slug}.md`);
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Post ${slug} not found`);
  }
  
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data: existingData, content: existingContent } = matter(fileContents);
  
  const newContent = matter.stringify(content ?? existingContent, {
    ...existingData,
    ...data,
    date: data.date || existingData.date,
  });
  
  fs.writeFileSync(filePath, newContent, 'utf8');
}

export function deletePost(slug: string): void {
  const filePath = path.join(postsDirectory, `${slug}.md`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}