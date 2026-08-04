import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["sharp"],
};

export default withPayload(nextConfig);
