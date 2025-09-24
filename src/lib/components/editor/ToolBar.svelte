<script lang="ts">
    import { Button } from "$lib/components/ui/button";
    import * as Tooltip from "$lib/components/ui/tooltip";
    import type { Snippet } from "svelte";

    interface Props {
        tools: {
            name: string;
            icon: any;
            tooltip?: string;
            action: () => void;
        }[];
        children?: Snippet;
    }

    let {
        tools, children
    }: Props = $props();
</script>

<div class="flex flex-row items-center justify-between border-b bg-sidebar">
    <!-- 左侧图标组 -->
    <div class="flex items-center gap-2">
        {#each tools as tool (tool.name)}
            <Tooltip.Root>
                <Tooltip.Trigger>
                    <Button variant="ghost" onclick={tool.action} class="rounded-none [&_svg]:size-5">
                        <tool.icon />
                    </Button>
                </Tooltip.Trigger>
                {#if tool.tooltip}
                    <Tooltip.Content>
                        <p>{tool.tooltip}</p>
                    </Tooltip.Content>
                {/if}
            </Tooltip.Root>
        {/each}

        {#if children}
            {@render children()}
        {/if}
    </div>
</div>
