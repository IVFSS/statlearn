import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    optimizePackageImports: ["lucide-react", "@visx/scale", "@visx/group", "@visx/axis", "@visx/grid", "@visx/shape", "@visx/curve", "@visx/tooltip", "@visx/event"],
  },
};

export default nextConfig;
