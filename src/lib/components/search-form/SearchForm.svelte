<script lang="ts">
    import { Label } from "@/components/ui/label";
    import * as Sidebar from "@/components/ui/sidebar";
    import type { WithElementRef } from "bits-ui";
    import Search from "@lucide/svelte/icons/search";
    import type { HTMLFormAttributes } from "svelte/elements";
    import { cn } from "@/utils/utils";

    let { ref = $bindable(null), class: className, ...restProps }: WithElementRef<HTMLFormAttributes> = $props();
</script>

<form bind:this={ref} {...restProps}>
    <Sidebar.Group class="py-1">
        <Sidebar.GroupContent class="relative">
            <Sidebar.Input id="search" placeholder="搜索..." class={cn("pl-8", className)} />
            <Search
                    class="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 select-none opacity-50"
            />
        </Sidebar.GroupContent>
    </Sidebar.Group>
</form>