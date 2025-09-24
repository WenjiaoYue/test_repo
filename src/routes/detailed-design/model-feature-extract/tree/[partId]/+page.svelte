<script lang="ts">
    import { page } from "$app/state";
    import JsonExplorer from "@/components/json-explorer/JsonExplorer.svelte";
    import { Button } from "@/components/ui/button";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import { invalidate } from "$app/navigation";
    import ErrorBoundary from "@/components/error-boundary/ErrorBoundary.svelte";

    type CatiaTreeData = {
        name: string;
        error?: string;
        errorType?: string;
        message?: string;
        [key: string]: any;
    };

    type PageData = {
        catiaTree?: CatiaTreeData;
        error?: {
            message: string;
            code: string;
        };
    };

    let { data }: { data: Promise<PageData> } = $props();

    const handleRetry = () => {
        invalidate("app:page-data");
    };
</script>

<ErrorBoundary>
    <div class="flex flex-col h-full overflow-hidden">
        {#await data}
            <div class="flex items-center justify-center h-full">
                <div class="text-center">
                    <div
                        class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"
                    ></div>
                    <div class="text-lg">
                        正在解析 {page.params.partId} 结构树...
                    </div>
                </div>
            </div>
        {:then resolvedData}
            {#if resolvedData.error}
                <div class="flex flex-col h-full p-8 space-y-4">
                    <h2 class="text-xl font-semibold text-red-400 mb-2">
                        加载失败
                    </h2>
                    <p class="mb-3">零件图号: {page.params.partId}</p>
                    <p class="text-red-400">{resolvedData.error.message}</p>
                    <p class="text-sm">错误代码: {resolvedData.error.code}</p>
                    <Button onclick={handleRetry} variant="outline" class="w-32">
                        重新加载
                    </Button>
                </div>
            {:else if resolvedData.catiaTree}
                <ScrollArea class="h-full">
                    <ErrorBoundary>
                        <JsonExplorer data={resolvedData.catiaTree} searchable={true} />
                    </ErrorBoundary>
                </ScrollArea>
            {/if}
        {:catch error}
            <div class="flex flex-col p-8 space-y-2">
                <p>零件图号: {page.params.partId}</p>
                <h2 class="text-red-400">结构树解析错误</h2>
                <p class="text-sm text-muted-foreground">{error?.message || String(error)}</p>
                <Button onclick={handleRetry} variant="outline" class="w-32">
                    重新加载
                </Button>
            </div>
        {/await}
    </div>
</ErrorBoundary>
