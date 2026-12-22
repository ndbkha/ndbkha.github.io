const staticExport = process.env.STATIC_EXPORT === "true";

export default {
  devIndicators: false,
  turbopack: { root: process.cwd() },
  ...(staticExport && { output: "export", images: { unoptimized: true } }),
};
