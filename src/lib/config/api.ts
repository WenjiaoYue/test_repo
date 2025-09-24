// API 配置文件 - 使用 Tauri store 进行配置管理
import { getApiConfig, getBaseUrl } from '@/stores/api_config';

// API 请求通用类型
export interface ApiResponse<T = any> {
  code: number;
  message?: string;
  value?: T;
}

// 向后兼容的 API_CONFIG 对象
export const API_CONFIG = {
  get BASE_URL() {
    // 这是一个同步getter，但实际需要异步获取
    // 建议使用 getBaseUrl() 函数替代
    return "http://127.0.0.1:8080";
  },
  TIMEOUT: 10000, // 10秒超时
  ENDPOINTS: {
    PROCESS_INSTRUCTIONS: "/record",
    AUTOCOMPLETE_KEYS: "/record",
    TEMPLATES: "/templates",
    KEY_VALUES: "/record"

  }
} as const;

// 通用API请求工具函数
export async function makeApiRequest<T = any>(
  endpoint: string,
  partId: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  if (!partId) {
    throw new Error("partId 参数不能为空");
  }

  const baseUrl = await getBaseUrl();
  const url = `${baseUrl}${endpoint}?partId=${encodeURIComponent(partId)}`;
  
  const config = await getApiConfig();
  const timeout = config?.timeout || 10000;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      ...options,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// 便捷函数：构建完整的 API URL
export async function buildApiUrl(endpoint: string, partId?: string): Promise<string> {
  const baseUrl = await getBaseUrl();
  
  let url = `${baseUrl}${endpoint}`;
  if (partId) {
    url += `/${encodeURIComponent(partId)}`;
  }
  
  return url;
}