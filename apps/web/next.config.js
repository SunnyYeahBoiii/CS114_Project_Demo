import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["fruit.sunnydev.qzz.io"],
  turbopack: {
    root: path.join(__dirname, "../.."),
  },
};

export default nextConfig;
