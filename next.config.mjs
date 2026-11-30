/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config) { if (process.env.TIKLINK_NO_BUILD_CACHE === 'true') config.cache = false; return config; },
  // Allow isolated verification builds without disturbing the running dev server.
  distDir: process.env.TIKLINK_BUILD_DIR || ".next",
  async redirects() {
    const { readFile } = await import('node:fs/promises');
    const manifest = JSON.parse(await readFile(new URL('./V1.1/media/category-covers.generated.json', import.meta.url), 'utf8'));
    return manifest.baseUrl ? [{ source: '/category-covers/:path*', destination: manifest.baseUrl + '/category-covers/:path*', permanent: false }] : [];
  },
  async rewrites() {
    return {beforeFiles: [
      {source:"/r/:linkId",destination:"/api/public-redirect?linkId=:linkId"},
      {source:'/s/:slug/categories/:category*',destination:'/v1-1/s/:slug/categories/:category*'},
      {source:'/s/:slug/shop',destination:'/v1-1/s/:slug/shop'},
      {source:'/s/:slug/products/:product',destination:'/v1-1/s/:slug/products/:product'},
    ]};
  },
  async headers() {
    return [
      {source:"/public-runtime/:file",headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
      {source:"/fonts/app/:file",headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
      {source:"/images/optimized/:file",headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
      {source:"/favicon-v11.png",headers:[{key:"Cache-Control",value:"public, max-age=86400, stale-while-revalidate=604800"}]},
      {source:"/favicon.ico",headers:[{key:"Cache-Control",value:"public, max-age=86400, stale-while-revalidate=604800"}]},
      { source: "/category-covers/:category/:revision/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
