<script lang="ts">
    import { Button } from "@/components/ui/button/index.js";
    import { CloudUpload, Triangle } from "lucide-svelte";
    import * as Collapsible from "$lib/components/ui/collapsible";
    import type { Snippet } from "svelte";
    import { Download } from "@lucide/svelte";
    import * as Tooltip from "$lib/components/ui/tooltip";
    import { cn } from "@/utils/utils";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import {
        buttonVariants
    } from "$lib/components/ui/button/index.js";
    import { Label } from "@/components/ui/label";
    import { Input } from "@/components/ui/input";
    import FileUploadDialog from "@/components/section-collapsible/FileUploadDialog.svelte";

    let { title, isUpload = false, children }: { title: string, isUpload?: boolean, children?: Snippet } = $props();

    let isOpen = $state(true);

</script>

<div class="pl-2 pr-8 py-2">
    <Collapsible.Root class="w-full group/collapsible"
                      open={isOpen}>
        <div class="flex items-center rounded-xs gap-1 bg-slate-500">
            <Collapsible.Trigger>
                {#snippet child({props})}
                    <Button variant="none" size="sm" {...props}
                            onclick={() => isOpen = !isOpen}>
                        <Triangle
                                fill="currentColor"
                                class="rotate-90 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180"
                        />
                    </Button>
                {/snippet}
            </Collapsible.Trigger>
            <div class="flex flex-row items-center w-full justify-between">
                <h4 class="text-base font-semibold">{title}</h4>
                {#if isUpload}
                    <Tooltip.Root>
                        <Tooltip.Trigger>
                            <FileUploadDialog />
                        </Tooltip.Trigger>
                        <Tooltip.Content>
                            <p>上传工艺准备文件</p>
                        </Tooltip.Content>
                    </Tooltip.Root>
                {/if}

            </div>

        </div>
        <Collapsible.Content class="mt-2">
            {#if children}
                <div class="ml-6">
                    {@render children()}
                </div>
            {/if}
        </Collapsible.Content>
    </Collapsible.Root>
</div>
