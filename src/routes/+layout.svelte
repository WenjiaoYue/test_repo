<script lang="ts">
    import "../app.css";
    import { mode, ModeWatcher } from "mode-watcher";
    import * as Sidebar from "$lib/components/ui/sidebar/index.js";
    import SideBar from "@/components/sidebar/SideBar.svelte";
    import { Toaster } from 'svelte-sonner'
    import ErrorBoundary from "@/components/error-boundary/ErrorBoundary.svelte";

    let { children } = $props();

</script>

<Toaster theme={mode.current} closeButton richColors position="top-right"/>
<ModeWatcher disableTransitions={true} />

<ErrorBoundary>
    <div class=" flex flex-row w-dvw h-dvh select-none">
        <Sidebar.Provider>
            <SideBar />
            <main class="h-full w-full">
                <ErrorBoundary>
                    {@render children?.()}
                </ErrorBoundary>
            </main>
        </Sidebar.Provider>
    </div>
</ErrorBoundary>
