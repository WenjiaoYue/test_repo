<script lang="ts">
    import * as Collapsible from "@/components/ui/collapsible";
    import * as Sidebar from "$lib/components/ui/sidebar/index.js";
    import { ChevronRight } from "@lucide/svelte";
    import { page } from "$app/state";

    let {
        items,
    }: {
        items: {
            title: string;
            url?: string;
            // this should be `Component` after @lucide/svelte updates types
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            icon?: any;
            isActive?: boolean;
            items?: {
                title: string;
                url: string;
            }[];
        }[];
    } = $props();

    // 每个菜单项的展开状态
    let expandedItems: Record<string, boolean> = $state({
        "数据准备": true,
        "详细工艺设计": true
    });

    // 切换菜单项的展开状态
    function toggleExpanded(itemTitle: string) {
        expandedItems[itemTitle] = !expandedItems[itemTitle];
    }
</script>

<Sidebar.Group class="-mt-2">
    <Sidebar.Menu>
        {#each items as item (item.title)}
            <Collapsible.Root open={expandedItems[item.title]} class="group/collapsible">
                {#snippet child({props})}
                    <Sidebar.MenuItem {...props}>
                        <Collapsible.Trigger>
                            {#snippet child({props})}
                                <Sidebar.MenuButton {...props} onclick={() => toggleExpanded(item.title)} class="rounded-xs hover:bg-bg-highlight/20">
                                    {#snippet tooltipContent()}
                                        {item.title}
                                    {/snippet}
                                    {#if item.icon}
                                        <item.icon />
                                    {/if}
                                    <span>{item.title}</span>
                                    <ChevronRight
                                            class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                                    />
                                </Sidebar.MenuButton>
                            {/snippet}
                        </Collapsible.Trigger>
                        <Collapsible.Content>
                            {#if item.items}
                                <Sidebar.MenuSub>
                                    {#each item.items as subItem (subItem.title)}
                                        {@const isActive = page.url.pathname.startsWith(subItem.url) }
                                        <Sidebar.MenuSubItem>
                                            <Sidebar.MenuSubButton class="rounded-xs hover:bg-bg-highlight/20"
                                                isActive={isActive}
                                            >
                                                {#snippet child({props})}
                                                    <a
                                                        href={subItem.url}
                                                        draggable="false"
                                                        {...props}
                                                    >
                                                        <span>{subItem.title}</span>
                                                    </a>
                                                {/snippet}
                                            </Sidebar.MenuSubButton>
                                        </Sidebar.MenuSubItem>
                                    {/each}
                                </Sidebar.MenuSub>
                            {/if}
                        </Collapsible.Content>
                    </Sidebar.MenuItem>
                {/snippet}
            </Collapsible.Root>
        {/each}
    </Sidebar.Menu>
</Sidebar.Group>
