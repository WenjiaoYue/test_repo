<script lang="ts">
  import { onMount } from 'svelte';
  import { ErrorHandler } from '@/utils/error-handler';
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
  let errorHandled = false;

  function handleError(err: Error) {
    hasError = true;
    error = err;
    ErrorHandler.handle(err, 'ErrorBoundary', 'high');
    onError?.(err);
  }

  function retry() {
    hasError = false;
    error = null;
    errorId += 1; // 强制重新渲染
  }

  onMount(() => {
    // 全局错误监听 - 但不阻止应用运行
    const handleGlobalError = (event: ErrorEvent) => {
      ErrorHandler.handle(new Error(event.message), 'GlobalError', 'low');
      // 不设置hasError，让应用继续运行
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason instanceof Error 
        ? event.reason 
        : new Error(String(event.reason));
      ErrorHandler.handle(error, 'UnhandledPromise', 'low');
      // 不设置hasError，让应用继续运行
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  });
</script>

{#key errorId}
  {#if hasError && error && fallback}
    <!-- Render the fallback content with the error and retry function -->
    {#await fallback({ error, retry }) then fallbackContent}
      {@html fallbackContent}
    {/await}
  {:else}
    {#await children() then result}
      <!-- Render the result from children -->
      {@html result}
    {:catch err}
      <!-- 组件级错误 - 显示toast但不阻止渲染 -->
      {ErrorHandler.handle(err, 'ComponentError', 'medium')}
      {@html children()}
    {/await}
  {/if}
{/key}
