<script lang="ts">
    import { cn } from "@/utils/utils";
    import { Button, buttonVariants } from "@/components/ui/button";
    import { CloudUpload, FolderOpen, Trash2 } from "lucide-svelte";
    import { open } from '@tauri-apps/plugin-dialog';
    import { readFile } from '@tauri-apps/plugin-fs';
    import * as Dialog from "$lib/components/ui/dialog";

    ;


    import { getBaseUrl } from '@/stores/api_config';

    interface FileItem {
        id: string;
        name: string;
        file: string; // 存储文件的绝对路径
    }

    let fileList = $state<FileItem[]>([{ id: crypto.randomUUID(), name: '', file: "" }]);
    let isUploading = $state(false);
    let uploadProgress = $state<Record<string, number>>({});


    // 允许的文件扩展名
    const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.zip', '.rar'];

    function addNewFileInput() {
        fileList.push({ id: crypto.randomUUID(), name: '', file: "" });
    }

    function isValidFileExtension(filename: string): boolean {
        const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
        return ALLOWED_EXTENSIONS.includes(extension);
    }

    function removeFileInput(id: string) {
        // 清除对应的上传进度
        delete uploadProgress[id];

        fileList = fileList.filter(item => item.id !== id);
        // 确保至少有一个输入框
        if (fileList.length === 0) {
            fileList = [{ id: crypto.randomUUID(), name: '', file: "" }];
        }
    }

    async function selectFile(id: string) {
        try {
            // 使用 Tauri dialog API 打开文件选择对话框
            const filePath = await open({
                multiple: false,
                filters: [
                    {
                        name: '支持的文件',
                        extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'zip', 'rar']
                    }
                ]
            });

            if (filePath && true) {
                // 检查文件扩展名
                if (!isValidFileExtension(filePath)) {
                    alert(`不支持的文件格式。支持的格式: ${ ALLOWED_EXTENSIONS.join(', ') }`);
                    return;
                }

                const fileItem = fileList.find(item => item.id === id);
                if (fileItem) {
                    fileItem.file = filePath; // 存储绝对路径
                    // 从路径中提取文件名
                    fileItem.name = filePath.split(/[/\\]/).pop() || '';
                }

                // 如果这是最后一个输入框且已选择文件，自动添加新的输入框
                const currentIndex = fileList.findIndex(item => item.id === id);
                if (currentIndex === fileList.length - 1) {
                    addNewFileInput();
                }
            }
        } catch (error) {
            console.error('选择文件时出错:', error);
        }
    }

    function clearFile(id: string) {
        const fileItem = fileList.find(item => item.id === id);
        if (fileItem) {
            fileItem.file = "";
            fileItem.name = "";
        }
        // 清除对应的上传进度
        delete uploadProgress[id];
    }

    async function handleUpload() {
        const validFiles = fileList.filter(item => item.file !== "");

        if (validFiles.length === 0) {
            alert('请选择至少一个文件');
            return;
        }

        isUploading = true;
        uploadProgress = {};

        try {
            // 逐个上传文件，因为 API 一次只能上传一个文件
            for (let i = 0; i < validFiles.length; i++) {
                const fileItem = validFiles[i];

                try {
                    console.log(`正在上传文件 ${ i + 1 }/${ validFiles.length }: ${ fileItem.name }`);

                    // 设置当前文件上传进度
                    uploadProgress[fileItem.id] = 0;

                    // 使用 Tauri 的文件系统 API 读取文件内容
                    const fileContent = await readFile(fileItem.file);
                    uploadProgress[fileItem.id] = 50; // 文件读取完成

                    // 创建 multipart form data
                    const formData = new FormData();
                    const blob = new Blob([fileContent]);
                    formData.append('file', blob, fileItem.name);

                    // 使用标准 fetch API 发送请求
                    const baseUrl = await getBaseUrl();
                    const response = await fetch(`${baseUrl}/records`, {
                        method: 'PUT',
                        body: formData
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        throw new Error(`上传失败: ${ response.status } ${ response.statusText }. ${ errorText }`);
                    }

                    const result = await response.json();
                    uploadProgress[fileItem.id] = 100; // 上传完成
                    console.log(`文件 ${ fileItem.name } 上传成功:`, result);

                } catch (error) {
                    console.error(`上传文件 ${fileItem.name} 时出错:`, error);
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    alert(`上传文件 ${fileItem.name} 失败: ${errorMessage}`);
                    return;
                }
            }

            alert(`成功上传 ${ validFiles.length } 个文件`);

            // 上传成功后清空文件列表和进度
            uploadProgress = {};
            fileList = [{ id: crypto.randomUUID(), name: '', file: "" }];

        } finally {
            isUploading = false;
        }
    }
</script>

<Dialog.Root>
    <Dialog.Trigger
            class={cn(buttonVariants({ variant: "ghost" }), "rounded-none [&_svg]:size-5")}
    >
        <CloudUpload />
    </Dialog.Trigger>

    <Dialog.Content class="max-w-[800px] max-h-[80vh] overflow-y-auto">
        <Dialog.Header>
            <Dialog.Title>上传工艺准备文件</Dialog.Title>
        </Dialog.Header>

        <div class="space-y-3 py-4">
            {#each fileList as fileItem (fileItem.id)}
                <div class="flex items-center gap-2">
                    <div class="flex-1">
                        {#if fileItem.file}
                            <!-- 已选择文件时显示文件信息 -->
                            <div class="flex items-center gap-2 p-2 border rounded-md bg-muted/50">
                                <div class="flex-1 min-w-0">
                                    <div class="text-sm font-medium truncate">{fileItem.name}</div>
                                    <div class="text-xs text-muted-foreground truncate" title={fileItem.file}>
                                        {fileItem.file}
                                    </div>
                                    {#if uploadProgress[fileItem.id] !== undefined}
                                        <!-- 上传进度条 -->
                                        <div class="mt-1">
                                            <div class="w-full bg-muted rounded-full h-1">
                                                <div
                                                        class="bg-primary h-1 rounded-full transition-all duration-300"
                                                        style="width: {uploadProgress[fileItem.id]}%"
                                                ></div>
                                            </div>
                                            <div class="text-xs text-muted-foreground mt-0.5">
                                                {uploadProgress[fileItem.id]}%
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        {:else}
                            <!-- 未选择文件时显示选择按钮 -->
                            <Button
                                    variant="outline"
                                    onclick={() => selectFile(fileItem.id)}
                                    class="w-32 justify-start text-muted-foreground"
                                    disabled={isUploading}
                            >
                                <FolderOpen class="h-4 w-4 mr-2" />
                                选择文件...
                            </Button>
                        {/if}
                    </div>

                    {#if fileItem.file}
                        <Button
                                variant="ghost"
                                size="sm"
                                onclick={() => removeFileInput(fileItem.id)}
                                class="p-2 h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/20"
                                disabled={isUploading}
                        >
                            <Trash2 class="h-4 w-4" />
                        </Button>
                    {/if}
                </div>
            {/each}
        </div>

        <Dialog.Footer>
            <Dialog.Close>
                <Button variant="outline" disabled={isUploading}>取消</Button>
            </Dialog.Close>
            <Button
                    onclick={handleUpload}
                    disabled={isUploading || fileList.filter(item => item.file !== "").length === 0}
            >
                {#if isUploading}
                    <div class="flex items-center gap-2">
                        <div class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        上传中...
                    </div>
                {:else}
                    上传 ({fileList.filter(item => item.file !== "").length} 个文件)
                {/if}
            </Button>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
