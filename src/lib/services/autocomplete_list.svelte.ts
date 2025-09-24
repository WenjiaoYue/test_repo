import { getBaseUrl } from "@/stores/api_config";


class AutocompleteList {
    #_partId = $state<string>("");
    autocompleteKeys = $state<string[]>([]);
    isLoadingKeys = $state(false);

    constructor(partId: string) {
        this.#_partId = partId;
    }

    get partId() {
        return this.#_partId;
    }
    set partId(partId: string) {
        this.#_partId = partId;
        this.fetchKeyList();
    }


    async fetchKeyList() {
        if (!this.#_partId) {
            console.warn("获取自动补全keys失败: partId 未设置");
            return;
        }

        try {
            const baseUrl = await getBaseUrl();
            const response = await fetch(`${baseUrl}/record/${this.#_partId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
            }
            const data = await response.json();
            if (data.code === 2000 && Array.isArray(data.value)) {
                this.autocompleteKeys = data.value;
            } else {
                console.warn("API返回数据格式异常:", data);
                this.autocompleteKeys = [];
            }
        } catch (error) {
            console.error("获取自动补全keys失败:", error);
            this.autocompleteKeys = [];
        } finally {
            this.isLoadingKeys = false;
        }
    }

    async fetchValue(key: string): Promise<string> {
        if (!this.#_partId) {
            console.warn('获取key值失败: partId 未设置');
            return key;
        }

        if (!key || key.trim() === '') {
            console.warn('获取key值失败: key 为空');
            return key;
        }

        try {
            const baseUrl = await getBaseUrl();
            const apiUrl = `${baseUrl}/record/${this.#_partId}/${encodeURIComponent(key)}`;
            const response = await fetch(apiUrl);
            if (!response.ok) {
                return `{${key}}`;
            }
            const data = await response.json();
            if (data.code === 4001 && data.message && data.message.trim() !== '') {
                return data.message;
            } else {
                return `{${key}}`;
            }
        } catch (error) {
            console.error(`获取key值失败 (${key}):`, error);
            return `{${key}}`;
        }
    }
}

export default AutocompleteList;