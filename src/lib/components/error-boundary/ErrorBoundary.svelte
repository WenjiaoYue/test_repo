<script lang="ts">
    import { onMount } from 'svelte';
    import { ErrorHandler } from '@/utils/error-handler';
    import { Button } from '@/components/ui/button';
    import { AlertTriangle, RefreshCw } from 'lucide-svelte';
    import type { Snippet } from 'svelte';

    let {
        children,
        fallback,
        onError
    }: {
        children: Snippet;
        fallback?: Snippet<[{ error: Error; retry: () => void }]>;
        onError?: (error: Error) => void;
    } = $props();

    let hasError = $state(false);
    let error = $state<Error | null>(null);
    let errorId = $state(0);

    function handleError(err: Error) {
        hasError = true;
        error = err;
        ErrorHandler.handle(err, 'ErrorBoundary');
        onError?.(err);
    }

    function retry() {
        hasError = false;
        error = null;
        errorId += 1; // 强制重新渲染
    }

    onMount(() => {
        const originalConsoleError = console.error;
        console.error = (...args) => {
            const errorArg = args.find(arg => arg instanceof Error);
            if (errorArg) {
                handleError(errorArg);
            }
            originalConsoleError(...args);
        };

        // 全局错误监听
        const handleGlobalError = (event: ErrorEvent) => {
            handleError(new Error(event.message));
        };

        const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
            const error = event.reason instanceof Error 
                ? event.reason 
                : new Error(String(event.reason));
            handleError(error);
        };

        window.addEventListener('error', handleGlobalError);
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        return () => {
            console.error = originalConsoleError;
            window.removeEventListener('error', handleGlobalError);
            window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        };
    });
</script>

{#key errorId}
    {#if hasError && error}
        {#if fallback}
            {@render fallback({ error, retry })}
        {:else}
            <div class="flex flex-col items-center justify-center h-full p-8 space-y-4">
                <AlertTriangle class="w-16 h-16 text-destructive" />
                <h2 class="text-xl font-semibold">出现错误</h2>
                <p class="text-muted-foreground text-center max-w-md">
                    应用遇到了一个错误，请尝试刷新页面或联系技术支持。
                </p>
                <div class="flex gap-2">
                    <Button onclick={retry} variant="outline">
                        <RefreshCw class="w-4 h-4 mr-2" />
                        重试
                    </Button>
                    <Button onclick={() => window.location.reload()}>
                        刷新页面
                    </Button>
                </div>
                {#if error.message}
                    <details class="mt-4 text-sm text-muted-foreground">
                        <summary class="cursor-pointer">错误详情</summary>
                        <pre class="mt-2 p-2 bg-muted rounded text-xs overflow-auto max-w-md">
{error.message}
{error.stack}
                        </pre>
                    </details>
                {/if}
            </div>
        {/if}
    {:else}
        {@render children()}
    {/if}
{/key}