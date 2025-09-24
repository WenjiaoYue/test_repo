import { getBaseUrl } from "@/stores/api_config";
import { fetch } from '@tauri-apps/plugin-http';

export interface InfoBlock {
    id: number;
    title?: string;
    content?: string;
}

export interface InstructionRow {
    id: number;
    unite?: string;
    kind?: string;
    op_no?: string;
    work_description?: string;
    tools?: string;
    work?: string;
}

class InstructionJson {
    partId: string = $state("");
    infos: InfoBlock[] = $state([]);
    instructions: InstructionRow[] = $state([]);

    #nextInfoId = 0;
    #nextInstructionId = 0;

    constructor(partId: string) {
        this.partId = partId;
        this.infos = [{
            id: this.#nextInfoId++,
            title: "标题",
            content: ""
        }];
        this.instructions = [{
            id: this.#nextInstructionId++,
            unite: "",
            kind: "",
            op_no: "",
            work_description: "",
            tools: "",
            work: ""
        }];
    }

    addInfo() {
        this.infos.push({
            id: this.#nextInfoId++,
            title: "标题",
            content: ""
        });
        console.log("added", this.infos);
    }

    removeInfo(id: number) {
        const index = this.infos.findIndex(info => info.id === id);
        if (index !== -1) {
            this.infos.splice(index, 1);
        }
    }

    addInstructionRow() {
        this.instructions.push({
            id: this.#nextInstructionId++,
            unite: "",
            kind: "",
            op_no: "",
            work_description: "",
            tools: "",
            work: ""
        });
        console.log("added instruction row", this.instructions);
    }

    combineInstructionJson(): {
        infos: InfoBlock[];
        instructions: InstructionRow[];
    } {
        return {
            infos: this.infos,
            instructions: this.instructions
        };
    }

    // 扫描JSON中的占位符 {}，只检查content字段和instructions下所有字段的占位符
    #extractPlaceholders(): string[] {
        let placeholders: string[] = [];
        try {
            // 检查info数组中的content字段
            this.infos.forEach((info: any, index: number) => {
                if (info.content && typeof info.content === 'string') {
                    placeholders.push(...this.#extractPlaceholdersFromString(info.content));
                }
            });
            this.instructions.forEach((instruction: any, index: number) => {
                Object.keys(instruction).forEach(key => {
                    if (key !== 'id' && instruction[key] && typeof instruction[key] === 'string') {
                        placeholders.push(...this.#extractPlaceholdersFromString(instruction[key]));
                    }
                });
            });
        } catch (error) {
            console.error('解析JSON时出错:', error);
        }

        return [...new Set(placeholders)]; // 去重
    }

    // 从字符串中提取占位符
    #extractPlaceholdersFromString(str: string): string[] {
        const regex = /\{([^{}]*?)}/g;
        let placeholders = [];
        let match;

        while ((match = regex.exec(str)) !== null) {
            const rawKey = match[1]; // 原始提取的内容
            let key = rawKey.trim(); // 提取{}中间的值并去除首尾空格


            // 过滤掉空key
            if (key && key.length > 0) {
                placeholders.push(key);
            } else {
            }
        }

        return placeholders;
    }

    // 请求API获取替换值
    async #fetchReplacementValue(key: string): Promise<string | null> {
        try {
            const baseUrl = await getBaseUrl();
            const response = await fetch(`${ baseUrl }/record/${ encodeURIComponent(this.partId) }/${ encodeURIComponent(key) }`, {
                method: 'GET'
            });

            if (!response.ok) {
                throw new Error(`API请求失败: ${ response.status }`);
            }

            const data = await response.json();
            return data.value || key; // 如果没有返回值，保持原key
        } catch (error) {
            console.error(`获取占位符 "${ key }" 的值时出错:`, error);
            return null; // 出错时返回null，表示不进行替换
        }
    }

    // 替换JSON中的占位符
    async #replacePlaceholders(jsonStr: string): Promise<string> {
        const placeholders = this.#extractPlaceholders();
        let result = jsonStr;

        // 并行请求所有占位符的替换值
        const replacementPromises = placeholders.map(async (key) => {
            const value = await this.#fetchReplacementValue(key);
            return { key, value };
        });

        const replacements = await Promise.all(replacementPromises);

        // 替换所有占位符
        for (const { key, value } of replacements) {
            // 只有当value不为null时才进行替换
            if (value !== null) {
                const regex = new RegExp(`\\{${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\}`, 'g');
                result = result.replace(regex, value);
                console.log(`✓ 占位符 "${ key }" 已替换为: "${ value }"`);
            } else {
                console.warn(`✗ 占位符 "${ key }" 因请求失败而跳过替换`);
            }
        }

        return result;
    }


    async generateInstruction(): Promise<string | undefined> {
        try {
            const currentData = this.combineInstructionJson();
            const jsonStr = JSON.stringify(currentData, null, 2);

            const placeholders = this.#extractPlaceholders();
            if (placeholders.length === 0) {
                console.log('未找到需要替换的占位符');
                return;
            }

            // 替换占位符
            const replacedJsonStr = await this.#replacePlaceholders(jsonStr);
            const replacedData = JSON.parse(replacedJsonStr);

            // 更新当前数据
            this.infos = replacedData.infos ?? this.infos;
            this.instructions = replacedData.instructions ?? this.instructions;

            console.log('占位符替换完成，最终结果:', replacedData);
            return replacedData;
        } catch (error) {
            console.error('生成过程中出错:', error);
            console.error('错误堆栈:', (error as Error).stack);
        }
    }

    // 验证JSON数据结构
    #validateJsonData(jsonData: any): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (!jsonData || typeof jsonData !== 'object') {
            errors.push("JSON数据必须是一个对象");
            return { isValid: false, errors };
        }

        // 验证info结构
        if (jsonData.infos !== undefined) {
            if (!Array.isArray(jsonData.infos)) {
                errors.push("info字段必须是数组类型");
            } else {
                jsonData.infos.forEach((info: any, index: number) => {
                    if (!info || typeof info !== 'object') {
                        errors.push(`info[${ index }]必须是对象类型`);
                    } else {
                        if (typeof info.title !== 'string' && info.title !== undefined) {
                            errors.push(`info[${ index }].title必须是字符串类型`);
                        }
                        if (typeof info.content !== 'string' && info.content !== undefined) {
                            errors.push(`info[${ index }].content必须是字符串类型`);
                        }
                    }
                });
            }
        }

        // 验证工作内容结构
        const hasWorkContents = jsonData.instructions && Array.isArray(jsonData.instructions);

        if (!hasWorkContents) {
            errors.push("必须包含instructions数组");
        }

        // 验证工作内容数组
        const workContents = jsonData.instructions
        if (workContents && Array.isArray(workContents)) {
            workContents.forEach((instruction: any, index: number) => {
                if (!instruction || typeof instruction !== 'object') {
                    errors.push(`工作内容[${ index }]必须是对象类型`);
                }
            });
        }

        return { isValid: errors.length === 0, errors };
    }

    // 从JSON数据加载指令
    loadFromJson(jsonData: any) {
        try {
            // 验证JSON数据结构
            const validation = this.#validateJsonData(jsonData);
            if (!validation.isValid) {
                const errorMessage = `JSON数据格式不正确：\n${ validation.errors.join('\n') }`;
                console.error(errorMessage);
                throw new Error(errorMessage);
            }

            // 加载信息块
            if (jsonData.infos && Array.isArray(jsonData.infos)) {
                this.infos = jsonData.infos.map((info: any) => ({
                    id: info.id || `info_${ this.#nextInfoId++ }`,
                    title: info.title || "标题",
                    content: info.content || ""
                }));
            }

            // 加载工作内容
            let workContents: any[] = [];
            if (jsonData.instructions && Array.isArray(jsonData.instructions)) {
                workContents = jsonData.instructions;
            }

            if (workContents.length > 0) {
                this.instructions = workContents.map((instruction: any, index: number) => ({
                    id: instruction.id || this.#nextInstructionId++,
                    unite: instruction.unite || "",
                    kind: instruction.kind || "",
                    op_no: instruction.op_no || "",
                    work_description: instruction.work_description || "",
                    tools: instruction.tools || "",
                    work: instruction.work || ""
                }));
            }

            console.log("JSON数据加载成功", jsonData);
        } catch (error) {
            console.error("JSON数据加载失败:", error);
            throw error;
        }
    }
}

export default InstructionJson;
