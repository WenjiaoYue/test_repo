import type { PageLoad } from "./$types";
import { readTextFile, BaseDirectory, exists } from "@tauri-apps/plugin-fs";

export const load: PageLoad = async ({ params }) => {
    const filePath = `${params.partId}.json`;

    try {
        // 检查文件是否存在
        const fileExists = await exists(filePath, {
            baseDir: BaseDirectory.AppData,
        });

        if (!fileExists) {
            return {
                error: {
                    message: '文件不存在',
                    code: 'FILE_NOT_FOUND'
                }
            };
        }

        const initData = await readTextFile(filePath, {
            baseDir: BaseDirectory.AppData,
        });

        const JsonData = JSON.parse(initData);

        return {
            catiaTree: {
                ...JsonData,
                name: params.partId,
            },
        };
    } catch (error) {
        return {
            error: {
                message: error instanceof Error ? error.message : '未知错误',
                code: 'LOAD_ERROR'
            }
        };
    }
};
