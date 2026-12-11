import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/quantum-practice-lab/*': ['./src/private/quantum-practice/**/*'],
  },
};

export default nextConfig;
