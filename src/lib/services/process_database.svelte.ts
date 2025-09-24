import { API_CONFIG } from "$lib/config/api";
import { getBaseUrl } from "@/stores/api_config";
import { fetch } from '@tauri-apps/plugin-http';

// API 响应数据类型
export type ApiResponse = {
    code: number;
    value: string[];
};

export type ValueApiResponse = {
    code: number;
    value: string;
};

// 状态管理类
export class ProcessDatabaseService {
    instructionTemplates = $state<string[]>([]);
    isLoading = $state(false);
    error = $state<string | null>(null);
    lastFetchedPartId = $state<string | null>(null);

    // 获取工艺准备数据
    async fetchProcessPreData(partId: string): Promise<void> {
        if (!partId) return;
        
        this.isLoading = true;
        this.error = null;
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);
            
            // 首先获取所有keys
            const baseUrl = await getBaseUrl();
            const response = await fetch(`${baseUrl}${API_CONFIG.ENDPOINTS.PROCESS_INSTRUCTIONS}/${partId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data: ApiResponse = await response.json();
            
            if (data.code === 2000 && Array.isArray(data.value)) {
                // 为每个key获取对应的value
                const keyValuePairs: string[] = [];
                
                for (const key of data.value) {
                    try {
                        const encodedKey = encodeURIComponent(key);
                        const valueController = new AbortController();
                        const valueTimeoutId = setTimeout(() => valueController.abort(), API_CONFIG.TIMEOUT);
                        
                        const valueResponse = await fetch(`${baseUrl}/record/${partId}/${encodedKey}`, {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            signal: valueController.signal
                        });
                        
                        clearTimeout(valueTimeoutId);
                        
                        if (valueResponse.ok) {
                            const valueData: ValueApiResponse = await valueResponse.json();
                            if (valueData.code === 2000) {
                                keyValuePairs.push(`${key}: ${valueData.value}`);
                            } else {
                                keyValuePairs.push(`${key}: [获取失败]`);
                            }
                        } else {
                            keyValuePairs.push(`${key}: [获取失败]`);
                        }
                    } catch (valueErr) {
                        console.error(`获取key "${key}" 的值失败:`, valueErr);
                        keyValuePairs.push(`${key}: [获取失败]`);
                    }
                }
                
                this.instructionTemplates = keyValuePairs;
                this.lastFetchedPartId = partId;
                console.log(`成功获取零件 ${partId} 的指令模板，共 ${keyValuePairs.length} 项`);
            } else {
                throw new Error(`API返回错误代码: ${data.code}`);
            }
            
        } catch (err) {
            console.error('获取指令模板失败:', err);
            
            if (err instanceof Error) {
                if (err.name === 'AbortError') {
                    this.error = '请求超时，请检查网络连接';
                } else {
                    this.error = `请求失败: ${err.message}`;
                }
            } else {
                this.error = '未知错误';
            }
            
            // 使用示例数据作为后备
            this.instructionTemplates = [];
            this.lastFetchedPartId = partId;
            // console.log('使用示例数据作为后备');
        } finally {
            this.isLoading = false;
        }
    }

    // 手动刷新数据
    async refreshData(partId: string): Promise<void> {
        if (partId) {
            await this.fetchProcessPreData(partId);
        }
    }

    // 重置状态
    reset(): void {
        this.instructionTemplates = [];
        this.isLoading = false;
        this.error = null;
        this.lastFetchedPartId = null;
    }
}