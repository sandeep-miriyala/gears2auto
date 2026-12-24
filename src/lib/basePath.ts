// Next.js's basePath/assetPrefix only rewrites <Link>, next/image and next/script.
// Plain fetch() calls to files in /public (our chapter text, manifest, pdf, sw.js)
// need the prefix added by hand so they still resolve once the site is served
// at https://<user>.github.io/<repo>/ instead of the domain root.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  if (!path.startsWith("/")) path = `/${path}`;
  return `${BASE_PATH}${path}`;
}
