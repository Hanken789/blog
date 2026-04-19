import { NextResponse } from 'next/server';
import { getAllPosts, createPost, updatePost, deletePost } from '@/lib/posts';

export async function GET() {
  const posts = getAllPosts();
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { slug, title, excerpt, tags, content } = body;

    if (!slug || !title || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    createPost(slug, { title, excerpt, tags, date: new Date().toISOString() }, content);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}