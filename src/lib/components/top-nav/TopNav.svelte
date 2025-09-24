<script lang="ts">
    import { page } from "$app/state";
    import { Button } from "@/components/ui/button";
    import { cn } from "@/utils/utils";

    // tab
    const navItems = [
        {
            label: "零件结构树",
            href: "/detailed-design/model-feature-extract/tree",
        },
        {
            label: "零件信息对比",
            href: "/detailed-design/model-feature-extract/info-compare",
        },
        {
            label: "零件点位提取",
            href: "/detailed-design/model-feature-extract/points",
        },
        {
            label: "零件点位对比",
            href: "/detailed-design/model-feature-extract/points-compare",
        },
        {
            label: "零件几何信息对比",
            href: "/detailed-design/model-feature-extract/shape-compare",
        },
    ];

    let { class: className = "" } = $props();
</script>

<div>
    <div
        class={cn(
            "border-b",
            "flex flex-row items-center",
            className
        )}
    >
        {#each navItems as item}
            {@const isActive =
                item.href + "/" + page.params.partId === page.url.pathname ||
                item.href === page.url.pathname}
            <Button
                class={cn(
                    "px-4 py-2 text-sm text-primary rounded-none transition-colors",
                    isActive
                        ? "bg-bg-highlight border-b-4 border-orange-400 hover:bg-bg-highlight"
                        : "bg-background hover:bg-secondary"
                )}
                href={item.href}
            >
                <span>{item.label}</span>
            </Button>
        {/each}
    </div>
</div>
