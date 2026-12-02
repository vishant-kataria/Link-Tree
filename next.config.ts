import type { NextConfig } from 'next';
import { basePath } from './lib/site-path';
const nextConfig: NextConfig = {
  basePath,
  async redirects() {
    return [{ source: '/', destination: basePath, basePath: false, permanent: false }];
  },
};
export default nextConfig;
