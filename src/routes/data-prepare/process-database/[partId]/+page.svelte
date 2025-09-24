<script lang="ts">
    import { page } from "$app/state";
    import SectionCollapsible from "@/components/section-collapsible/SectionCollapsible.svelte";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import { Button } from "@/components/ui/button";
    import { RefreshCw } from "lucide-svelte";
    import { cn } from "@/utils/utils";
    import { ProcessDatabaseService } from "@/services/process_database.svelte.js";

    // 创建服务实例
    const processService = new ProcessDatabaseService();

    // 手动刷新数据
    async function refreshData() {
        if (page.params.partId) {
            await processService.refreshData(page.params.partId);
        }
    }

    // 监听 partId 变化，自动获取数据
    $effect(() => {
        const currentPartId = page.params.partId;
        if (
            currentPartId &&
            currentPartId !== processService.lastFetchedPartId
        ) {
            processService.fetchProcessPreData(currentPartId);
        }
    });
</script>

<div class="overflow-auto h-full flex flex-col p-6">
    <!-- 页面标题和操作区域 -->
    <div class="flex items-center justify-between mb-4">
        <div>
            <h1 class="text-2xl font-bold text-foreground">工艺数据库</h1>
            <p class="text-sm text-muted-foreground mt-1">
                零件图号: {page.params.partId}
            </p>
        </div>

        <Button
            variant="outline"
            onclick={refreshData}
            disabled={processService.isLoading}
            class="rounded-xs"
        >
            <RefreshCw
                class={cn(
                    "w-4 h-4 mr-2",
                    processService.isLoading && "animate-spin"
                )}
            />
            刷新
        </Button>
    </div>

    <ScrollArea class="h-full">
        <div class="">


            <!-- 错误提示 -->
            {#if processService.error}
                <div
                    class="mb-4 p-4 bg-destructive/70 border border-destructive/20 rounded-xs"
                >
                    <div class="flex items-center">
                        <div class="w-2 h-2 bg-red-950 dark:bg-red-400 rounded-full mr-2"></div>
                        <span class="text-sm text-red-950 dark:text-red-400 font-medium"
                            >请求失败</span
                        >
                    </div>
                    <p class="text-sm text-red-950 dark:text-red-400 mt-1">
                        {processService.error}
                    </p>
                </div>
            {/if}

            <!-- 加载状态 -->
            {#if processService.isLoading}
                <div class="flex items-center justify-center py-12">
                    <div class="flex items-center space-x-2">
                        <RefreshCw class="w-5 h-5 animate-spin text-primary" />
                        <span class="text-sm text-muted-foreground"
                            >正在获取数据...</span
                        >
                    </div>
                </div>
            {:else}
                <!-- 工艺准备 -->
                <SectionCollapsible
                    title="工艺准备信息 ({processService.instructionTemplates
                        .length} 项)"
                    isUpload={true}
                >
                    <div class="bg-muted/20 rounded-xs p-6 border">
                        {#if processService.instructionTemplates.length === 0}
                            <div class="text-center py-8">
                                <p class="text-sm text-muted-foreground">
                                    暂无工艺准备数据
                                </p>
                            </div>
                        {:else}
                            <div class="flex flex-wrap gap-3">
                                {#each processService.instructionTemplates as template, index (template)}
                                    <span
                                        class="inline-flex items-center px-3 py-2 bg-primary/10 text-primary rounded-xs text-sm whitespace-pre-wrap"
                                    >
                                        {template}
                                    </span>
                                {/each}
                            </div>
                        {/if}
                    </div>
                </SectionCollapsible>
                <SectionCollapsible title="工艺指令">

                </SectionCollapsible>
            {/if}
        </div>
    </ScrollArea>
</div>
