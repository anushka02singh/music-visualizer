// Static export so the app can be hosted on GitHub Pages.
// BASE_PATH is set by the GitHub Actions workflow to "/<repo-name>".
const basePath = process.env.BASE_PATH || "";

export default {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
};
