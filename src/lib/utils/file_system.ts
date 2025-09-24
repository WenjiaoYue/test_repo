import { open, save } from "@tauri-apps/plugin-dialog";
import { BaseDirectory, create, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";

// TODO: add error handling
export async function selectFile(option: { title?: string, type?: string[] }): Promise<string | undefined> {
    try {
        // Open the file/folder picker dialog
        const filePath = await open({
            directory: false,
            multiple: false,
            filters: [
                {
                    name: option.title || "选择文件",
                    extensions: option.type || [""],
                },
            ],
        });

        return filePath || undefined;
    } catch (error) {
        console.error("Error selecting file/folder:", error);
        return undefined;
    }
}

// Overwrite the exist file
// TODO: add other policy for file exists
// TODO: add error handling
export async function saveJsonFile(json: any, fileName: string | undefined, path?: string) {
    const jsonString = JSON.stringify(json, null, 2);
    const file = await create(`${ fileName }.json`, { baseDir: BaseDirectory.AppData });
    await file.write(new TextEncoder().encode(jsonString));
    await file.close();
}

export async function saveJsonFileWithDialog(json: any, path?: string) {
    const jsonString = JSON.stringify(json, null, 2);
    try {
        const savePath = await save({
            title: "导出文件",
            defaultPath: path,
            filters: [{ name: "JSON", extensions: ["json"] }],
        });
        if (savePath) {
            await writeTextFile(savePath, jsonString);
        }
        console.log(`JSON文件已保存到: ${ savePath }`);
    } catch (error) {
        console.error(`保存JSON文件失败:`, error);
        throw error;
    }
}

export async function openJsonFile(): Promise<any> {
    try {
        const filePath = await open({
            title: "选择指令文件",
            directory: false,
            multiple: false,
            filters: [
                {
                    name: "JSON文件",
                    extensions: ["json"],
                },
            ],
        });
        if (!filePath) return;
        const fileContent = await readTextFile(filePath);
        return JSON.parse(fileContent);
    } catch (error) {
        console.error("打开文件失败:", error);

        // 根据不同的错误类型提供更具体的错误信息
        let errorMessage = "文件加载失败";

        if (error instanceof SyntaxError) {
            errorMessage = "JSON文件格式错误，请检查文件是否为有效的JSON格式";
        } else if ((error as Error).message && (error as Error).message.includes("Permission denied")) {
            errorMessage = "文件访问权限不足，请检查文件权限";
        } else if ((error as Error).message && (error as Error).message.includes("No such file")) {
            errorMessage = "文件不存在或已被移动";
        } else if ((error as Error).message && (error as Error).message.includes("Failed to read")) {
            errorMessage = "文件读取失败，请确保文件未被其他程序占用";
        } else {
            errorMessage = `文件加载失败: ${ (error as Error).message || "未知错误" }`;
        }

        alert(errorMessage);
    }
}

