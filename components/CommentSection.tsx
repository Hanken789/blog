'use client';

import { useEffect, useRef } from 'react';

export function CommentSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', '你的用户名/仓库名');
    script.setAttribute('data-repo-id', '填入 giscus 给的 ID');
    script.setAttribute('data-category', 'Announcements');
    script.setAttribute('data-category-id', '填入 giscus 给的 ID');
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'bottom');
    script.setAttribute('data-theme', 'preferred_color_scheme');
    script.setAttribute('data-lang', 'zh-CN');
    script.setAttribute('crossorigin', 'anonymous');
    script.async = true;

    ref.current?.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
        评论
      </h3>
      <div ref={ref} />
    </div>
  );
}