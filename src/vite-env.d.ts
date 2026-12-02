/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface AppBuildInfo {
  buildId: string;
  builtAt: string;
  commitSha: string | null;
}

declare const __APP_BUILD_INFO__: AppBuildInfo;
