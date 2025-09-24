// Tauri doesn't have a Node.js server to do proper SSR
// so we use adapter-static with a fallback to index.html to put the site in SPA mode
// See: https://svelte.dev/docs/kit/single-page-apps

import { initCatiaConfig } from "@/stores/catia_config";
import { initApiConfig } from "@/stores/api_config";

export const ssr = false;

export const load = async () => {
    // 判断是否在Tauri环境中运行
    if (typeof window !== 'undefined' && '__TAURI__' in window) {
        // 在Tauri环境中执行
        await initCatiaConfig();
        await initApiConfig();
    }
    // 在网页浏览器中则跳过执行
};