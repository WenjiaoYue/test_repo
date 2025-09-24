import { getBaseUrl } from "@/stores/api_config";
import { ErrorHandler } from "@/utils/error-handler";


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
            ErrorHandler.handle(new Error("partId 未设置"), "fetchKeyList");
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
                ErrorHandler.handle(new Error("API返回数据格式异常"), "fetchKeyList");
                this.autocompleteKeys = [];
            }
        } catch (error) {
            ErrorHandler.handle(error, "fetchKeyList");
            this.autocompleteKeys = [];
        } finally {
            this.isLoadingKeys = false;
        }
    }

    async fetchValue(key: string): Promise<string> {
        if (!this.#_partId) {
            ErrorHandler.handle(new Error("partId 未设置"), "fetchValue");
            return key;
        }

        if (!key || key.trim() === '') {
            ErrorHandler.handle(new Error("key 为空"), "fetchValue");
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
            ErrorHandler.handle(error, `fetchValue-${key}`);
            return `{${key}}`;
        }
    }
}

export default AutocompleteList;