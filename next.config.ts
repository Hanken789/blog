import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 使用 SSR 模式以支持 API 路由
  // 部署到 Vercel 时会自动处理
  images: {
    unoptimized: true,
  },
};

export default nextConfig;