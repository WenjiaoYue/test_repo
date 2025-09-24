<script lang="ts">
    import * as Sidebar from "@/components/ui/sidebar";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import * as ContextMenu from "$lib/components/ui/context-menu/index.js";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import { Component, FolderOpen, Plus } from "lucide-svelte";
    import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import { cn } from "@/utils/utils";
    import { message } from "@tauri-apps/plugin-dialog";
    import { ErrorHandler } from "@/utils/error-handler";
    import { getCatiaTree } from "@/services/catia";
    import { LoaderCircle } from "@lucide/svelte";
    import { goto } from "$app/navigation";
    import { selectFile, saveJsonFile } from "@/utils/file_system";
    import { path } from "@tauri-apps/api";
    import { page } from "$app/state";
    import PartList from "@/services/part_list.svelte";

    const partList = new PartList();

    let selectedId = $state("");

    /*
    @props baseUrl: the base url for the current page
    @props enableLoadingState: whether to show loading state for parts (default: false)
     */
    let {
        baseUrl,
        enableLoadingState = false
    }: {
        baseUrl: string;
        enableLoadingState?: boolean;
    } = $props();

    let partId: string | undefined = $state();
    let partFilePath: string | undefined = $state();
    let isDialogOpen = $state(false);
    let loadingParts = $state(new Set<string>());

    $effect(() => {
        goto(baseUrl + selectedId, { invalidateAll: false });
    });

    $inspect(partFilePath);
    $inspect(baseUrl);

    async function handleDialogSubmit() {
        // 关闭对话框但保持变量用于后续处理
        isDialogOpen = false;

        const currentPartId = partId;
        const currentPartFilePath = partFilePath;

        // 重置表单变量
        partId = undefined;
        partFilePath = undefined;

        // fetch 对应file的json格式并存储到本地
        if (currentPartFilePath && currentPartId) {
            // 先添加到列表中，以显示加载状态
            if (!partList.parts.some((existing) => existing.id === currentPartId)) {
                partList.addPart({
                    id: currentPartId,
                    name: currentPartId,
                    localPath: currentPartFilePath,
                });

                try {
                    loadingParts.add(currentPartId);
                    loadingParts = new Set(loadingParts); // 触发响应式更新

                    const json = await getCatiaTree(currentPartFilePath);
                    await saveJsonFile(json, currentPartId);
                } catch (error) {
                     await message(
                        `结构树解析失败: ${ error instanceof Error ? error.message : "未知错误" }`,
                        {
                            title: "错误",
                            kind: "error",
                        },
                    );

                    ErrorHandler.handle(error, "handleDialogSubmit");
                    // 解析失败时从列表中移除这个零件
                    partList.removePart(currentPartId);
                } finally {
                    loadingParts.delete(currentPartId);
                    loadingParts = new Set(loadingParts); // 触发响应式更新
                }
            }
        }
    }

    async function onReparsePartStructure(partId: string) {
        const part = partList.parts.find((p) => p.id === partId);
        if (!part || !part.localPath) {
            return;
        }

        try {
            loadingParts.add(partId);
            loadingParts = new Set(loadingParts);

            const json = await getCatiaTree(part.localPath);
            await saveJsonFile(json, partId);
            console.log(`重新解析完成: ${ partId }`);

            ErrorHandler.success(`重新解析完成`, partId);
        } catch (error) {
            console.error("重新解析失败:", error);
            await message(
                `重新解析失败: ${ error instanceof Error ? error.message : "未知错误" }`,
                {
                    title: "错误",
                    kind: "error",
                },
            );
            ErrorHandler.handle(error, "onReparsePartStructure");
        } finally {
            loadingParts.delete(partId);
            loadingParts = new Set(loadingParts);
        }
    }

    function onRemovePart(partId: string) {
        partList.removePart(partId);
        const currentPath = page.url.pathname;
        const pathSegments = currentPath.split('/').filter(Boolean);
        if (selectedId === partId) {
            selectedId = "";
            if (pathSegments.length > 0) {
                pathSegments.pop();
                const parentPath = '/' + pathSegments.join('/');
                goto(parentPath);
            }
        }
    }
</script>

<div
        class="flex flex-col border-r min-w-56 w-56 bg-sidebar h-full overflow-y-hidden"
>
    <div class="flex flex-row items-center px-3 py-1">
        <Component class="w-4 h-4" />
        <p class="font-medium text-base p-2">零件列表</p>

        <!-- Add part dialog -->
        <Dialog.Root bind:open={isDialogOpen}>
            <Dialog.Trigger
                    class={cn(
                    buttonVariants({ variant: "ghost", size: "icon" }),
                    "ml-auto",
                )}
                    onclick={async () => {
                        partFilePath = await selectFile({title: "选择Catia零件", type: [".CATPart"]})
                        if (partFilePath) {
                                partId = (await path.basename(partFilePath)).split(".")[0];
                            }
                    }}
            >
                <Plus />
            </Dialog.Trigger>
            <Dialog.Content class="sm:max-w-[700px]">
                <Dialog.Header>
                    <Dialog.Title>添加零件</Dialog.Title>
                    <Dialog.Description>选择零件的Catia文件</Dialog.Description>
                </Dialog.Header>
                <div class="grid gap-4 py-4">
                    <div class="grid grid-cols-5 items-center gap-4">
                        <Label for="name" class="text-right">零件图号</Label>
                        <Input
                                id="name"
                                bind:value={partId}
                                disabled
                                class="col-span-3"
                        />
                    </div>
                    <div class="grid grid-cols-5 items-center gap-4">
                        <Label for="path" class="text-right">文件路径</Label>
                        <Input
                                id="path"
                                bind:value={partFilePath}
                                class="col-span-3"
                        />
                        <Button variant="ghost" size="icon" onclick={async () => {
                            partFilePath = await selectFile({title: "选择Catia零件", type: [".CATPart"]})
                            if (partFilePath) {
                                partId = (await path.basename(partFilePath)).split(".")[0];
                            }
                        }}>
                            <FolderOpen />
                        </Button>
                    </div>
                </div>
                <Dialog.Footer>
                    <Dialog.Close>
                        <Button>取消</Button>
                    </Dialog.Close>
                    <!-- <Dialog.Close> -->
                    <Button
                            disabled={!partFilePath}
                            class=""
                            onclick={handleDialogSubmit}>确认
                    </Button
                    >
                    <!-- </Dialog.Close> -->
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog.Root>
    </div>

    <!-- PartList -->
    <ScrollArea class="h-full">
        {#each partList.parts as part (part.id)}
            {@const isActive = part.id ? part.id === selectedId : false}
            {@const isLoading = enableLoadingState && loadingParts.has(part.id)}
            <ContextMenu.Root>
                <ContextMenu.Trigger disabled={isLoading}>
                    <Sidebar.MenuButton
                            {isActive}
                            class="rounded-xs px-3 {isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-bg-highlight/20'}"
                    >
                        <!-- List items -->
                        {#snippet child({props})}
                            <!-- use "disable" to close data preload -->
                            <!-- ref: https://svelte.dev/docs/kit/link-options#Disabling-options-->
                            {#if isLoading}
                                <a
                                        href={"#"}
                                        class="cursor-not-allowed"
                                        onclick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                        onkeydown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                        draggable="false"
                                        {...props}
                                >
                                    <Component class="w-4 h-4 opacity-90" />
                                    <span class="text-sm opacity-90">{part.name}</span>
                                    <LoaderCircle class="animate-spin ml-auto" />
                                </a>
                            {:else}
                                <a
                                        data-sveltekit-preload-data="tap"
                                        href={baseUrl + selectedId}
                                        onclick={() => { selectedId = part.id }}
                                        draggable="false"
                                        {...props}
                                >
                                    <Component class="w-4 h-4" />
                                    <span class="text-sm">{part.name}</span>
                                </a>
                            {/if}
                        {/snippet}
                    </Sidebar.MenuButton>
                </ContextMenu.Trigger>
                <ContextMenu.Content class="w-36">
                    <ContextMenu.Item
                            inset
                            onSelect={() => onReparsePartStructure(part.id)}
                            disabled={isLoading}
                    >
                        重新提取
                    </ContextMenu.Item>
                    <ContextMenu.Item
                            inset
                            onSelect={() => onRemovePart(part.id)}
                            disabled={isLoading}
                    >
                        移除
                    </ContextMenu.Item>
                    <ContextMenu.Item inset disabled={isLoading}>重命名</ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
        {/each}
    </ScrollArea>
    <!-- <Sidebar.Footer>Footer</Sidebar.Footer> -->
</div>
