import { sampleData } from "@/components/json-explorer/test_catia";
import { platform } from "@tauri-apps/plugin-os";
import { Command } from "@tauri-apps/plugin-shell";
import { Store } from "@tauri-apps/plugin-store";
import { getCatiaConfig, type Catia_config } from "@/stores/catia_config";
import { resourceDir } from "@tauri-apps/api/path";
import { ErrorHandler } from "@/utils/error-handler";
import {
    readTextFile,
    writeTextFile,
    BaseDirectory,
    exists,
} from "@tauri-apps/plugin-fs";

async function updateExportTreeDataConfig(
    resourceDirectory: string,
    version: string,
) {
    try {
        // 获取CATIA配置
        const config = await getCatiaConfig();
        if (!config) {
            console.error("无法获取CATIA配置");
            return;
        }

        // 读取ExportTreeData.txt文件
        const configFilePath = "resources/CAA/CATEnv/ExportTreeData.txt";
        let configContent = await readTextFile(configFilePath, {
            baseDir: BaseDirectory.Resource,
        });

        // 构建新的配置值
        // 统一路径分隔符为反斜杠，然后提取CATIA目录
        let catiaPath = config.catiaInstallDir.replace(/\//g, "\\");
        // 从路径中移除 \win_b64\code\bin\CATSTART.exe 部分，获取CATIA根目录
        // 例如: C:\Program Files\Dassault Systemes\B28\win_b64\code\bin\CATSTART.exe -> C:\Program Files\Dassault Systemes\B28
        // const catiaDir = catiaPath.replace(/\\win_b64\\code\\bin\\[^\\]*$/, "");
        const caaDir =
            `${resourceDirectory}\\CAA\\ExportTreeData${version}`.replace(
                /\//g,
                "\\",
            );

        console.log("更新配置:");
        // console.log("CATIA_DIR:", catiaDir);
        console.log("CAA_DIR:", caaDir);
        let catia_config = await getCatiaConfig();
        let cagetiaDir = catia_config?.catiaInstallDir.replace(/\//g, "\\");
        // 替换CATIA_DIR和CAA_DIR
        configContent = configContent.replace(
            /^CATIA_DIR=.*$/m,
            `CATIA_DIR=${cagetiaDir}`,
        );
        configContent = configContent.replace(
            /^CAA_DIR=.*$/m,
            `CAA_DIR=${caaDir}`,
        );

        // 写回文件
        await writeTextFile(configFilePath, configContent, {
            baseDir: BaseDirectory.Resource,
        });
        console.log("ExportTreeData.txt 配置已更新");
    } catch (error) {
        ErrorHandler.handle(error, "updateExportTreeDataConfig");
    }
}

export async function getCatiaTree(part_path: string) {
    const resourceDirectory = await resourceDir();
    console.log(resourceDirectory);
    let check = await exists(part_path, {
        baseDir: BaseDirectory.AppData,
    });

    if (!check) {
        const error = new Error(`文件路径不存在: ${part_path}`);
        ErrorHandler.handle(error, "getCatiaTree");
        throw error;
    }
    const currentPlatform = platform();

    // 路径检查和转换：确保在Windows下使用正确的路径格式
    if (currentPlatform === "windows") {
        // 将正斜杠转换为反斜杠
        part_path = part_path.replace(/\//g, "\\");

        // 检查路径是否存在驱动器字母，如果没有则可能是相对路径
        if (!/^[A-Za-z]:/.test(part_path)) {
            ErrorHandler.handle(
                new Error(`part_path 可能不是有效的Windows绝对路径: ${part_path}`),
                "getCatiaTree",
            );
        }

        // 检查是否是CATPart文件
        if (!part_path.toLowerCase().endsWith(".catpart")) {
            ErrorHandler.handle(
                new Error(`文件可能不是CATPart文件: ${part_path}`),
                "getCatiaTree",
            );
        }
    }

    let version = "B20";

    // Tauri Resource文件夹
    let catEnv = `${resourceDirectory}\\resources\\CAA\\CATEnv`;
    let exe_path = `${resourceDirectory}\\resources\\CAA\\ExportTreeData${version}\\win_b64\\code\\bin\\CAAExportTreeDataMD.exe`;

    // 更新ExportTreeData.txt配置文件
    await updateExportTreeDataConfig(catEnv, version);

    // 命令完整形式
    // CATSTART
    // -run "C:\Users\passion\Desktop\CAAExportTreeDataR20\win_b64\code\bin\CAAExportTreeDataMD.exe C:\Users\passion\Desktop\W02-5312-1401-001.CATPart 100"
    // -env ExportTreeData
    // -direnv "C:\Users\passion\Desktop\CAAExportTreeDataR20\CATEnv"

    // TODO: check if catia path exists
    if (currentPlatform === "windows") {
        // 使用 Tauri 的 Command API 执行命令，将参数传入
        const command = Command.create("catia-tree", [
            "-run",
            `${exe_path} ${part_path} 100`,
            "-env",
            "ExportTreeData",
            "-direnv",
            `${catEnv}`,
        ]);

        let output;
        // 执行命令并等待完成
        const result = await command.execute();

        // 假设 result.stdout 是标准输出内容，且为JSON字符串
        try {
            output = JSON.parse(result.stdout);
            return output;
        } catch (e) {
            const error = new Error(`CATIA输出解析失败: ${e instanceof Error ? e.message : "未知错误"}`);
            ErrorHandler.handle(error, "getCatiaTree");
            throw error;
        }
    } else {
        // 模拟延时，用于测试加载状态
        await new Promise((resolve) => setTimeout(resolve, 2000));
        // 非Windows平台返回空的结构树数据
        ErrorHandler.info(`当前平台 ${currentPlatform} 不支持CATIA操作`);
        return {
            name: "未支持的平台",
            type: "platform_not_supported",
            bodies: [],
        };
    }
}
