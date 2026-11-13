// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// The Android app (mobile/) has no server: it needs plain files with an index.html shell.
// Only `node mobile/build.cjs` sets this; normal and Lovable builds are unchanged.
const ANDROID = process.env["RITUAL_TARGET"] === "android";

export default defineConfig({
  // Android: no deploy server; TanStack prerenders the shell from its own server bundle.
  ...(ANDROID ? { nitro: false } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(ANDROID ? { spa: { enabled: true, prerender: { outputPath: "/index.html" } } } : {}),
  },
  vite: {
    // Only reachable from this computer, never from other devices on the network.
    // (Lovable's cloud sandbox sets its own host, so this only affects running it locally.)
    server: { host: "localhost" },
    // Always pre-bundle these. @tanstack/react-router is served un-bundled in dev and imports
    // @tanstack/react-store, which imports the CommonJS use-sync-external-store shim. If that
    // chain reaches the browser un-bundled (seen after dev-server restarts), the page fails with
    // "does not provide an export named 'useSyncExternalStoreWithSelector'" and never hydrates.
    optimizeDeps: {
      include: ["@tanstack/react-store", "use-sync-external-store/shim/with-selector"],
    },
  },
});
