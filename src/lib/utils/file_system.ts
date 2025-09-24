import { open, save } from "@tauri-apps/plugin-dialog";
import { BaseDirectory, create, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { ErrorHandler } from "@/utils/error-handler";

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
        ErrorHandler.handle(error, "selectFile");
        return undefined;
    }
}

export async function saveJsonFile(json: any, fileName: string | undefined, path?: string) {
    try {
        const jsonString = JSON.stringify(json, null, 2);
        const file = await create(`${ fileName }.json`, { baseDir: BaseDirectory.AppData });
        await file.write(new TextEncoder().encode(jsonString));
        await file.close();
        ErrorHandler.success("文件保存成功", `${fileName}.json`);
    } catch (error) {
        ErrorHandler.handle(error, "saveJsonFile");
        throw error;
    }
}

export async function saveJsonFileWithDialog(json: any, path?: string) {
    try {
        const jsonString = JSON.stringify(json, null, 2);
        const savePath = await save({
            title: "导出文件",
            defaultPath: path,
            filters: [{ name: "JSON", extensions: ["json"] }],
        });
        if (savePath) {
            await writeTextFile(savePath, jsonString);
            ErrorHandler.success("文件导出成功", savePath);
        }
    } catch (error) {
        ErrorHandler.handle(error, "saveJsonFileWithDialog");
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
        ErrorHandler.success("文件加载成功", filePath);
        return JSON.parse(fileContent);
    } catch (error) {
        ErrorHandler.handle(error, "openJsonFile");
        throw error;
    }
}

