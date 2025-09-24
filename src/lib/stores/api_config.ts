import { Store } from "@tauri-apps/plugin-store";

export interface Api_config {
    baseUrl: string;
    timeout: number;
}

const defaultSettings: Api_config = {
    baseUrl: "http://127.0.0.1:8080",
    timeout: 10000 // 10秒超时
};

const configFileName = "apiConfig.json";
const configKey = "apiConfig";

export async function initApiConfig(): Promise<Api_config | undefined> {
    const store = await Store.load(configFileName);
    
    try {
        const config = await store?.get<Api_config>(configKey);

        if (config) {
            return config;
        } else {
            await store.set(configKey, defaultSettings);
            await store.save();
            console.log("API config initialized with default settings");

            return defaultSettings;
        }
    } catch (error) {
        console.error("Failed to initialize API config:", error);
        return defaultSettings;
    }
}

export async function getApiConfig(): Promise<Api_config | undefined> {
    const store = await Store.load(configFileName);
    const config = await store?.get<Api_config>(configKey);

    return config || defaultSettings;
}

export async function setApiConfig(config: Api_config) {
    const store = await Store.load(configFileName);
    await store.set(configKey, config);
    await store.save();
}

// 便捷函数，构建 API URL
export async function buildApiUrl(endpoint: string): Promise<string> {
    const config = await getApiConfig();
    if (!config) {
        throw new Error("Failed to load API configuration");
    }
    
    return `${config.baseUrl}${endpoint}`;
}

// 便捷函数，获取基础 URL
export async function getBaseUrl(): Promise<string> {
    const config = await getApiConfig();
    if (!config) {
        throw new Error("Failed to load API configuration");
    }
    
    return config.baseUrl;
}

// 便捷函数：获取超时配置
export async function getApiTimeout(): Promise<number> {
    const config = await getApiConfig();
    return config?.timeout || 10000;
}

// 便捷函数：重置 API 配置为默认值
export async function resetApiConfig(): Promise<void> {
    await setApiConfig(defaultSettings);
}

// 便捷函数：更新基础 URL
export async function updateBaseUrl(newBaseUrl: string): Promise<void> {
    const currentConfig = await getApiConfig();
    if (currentConfig) {
        await setApiConfig({
            ...currentConfig,
            baseUrl: newBaseUrl
        });
    }
}

// 便捷函数：更新超时时间
export async function updateApiTimeout(timeout: number): Promise<void> {
    const currentConfig = await getApiConfig();
    if (currentConfig) {
        await setApiConfig({
            ...currentConfig,
            timeout: timeout
        });
    }
}