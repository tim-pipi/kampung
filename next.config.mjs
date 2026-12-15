/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Reuse a visited page for 30s when switching tabs instead of re-rendering
    // it on the server. Your own edits still show at once: every server action
    // calls revalidatePath, which clears this cache. Housemates' edits can take
    // up to 30s to appear (or a pull-to-refresh).
    staleTimes: { dynamic: 30 },
  },
};
export default nextConfig;
