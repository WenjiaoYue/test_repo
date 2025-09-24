<script lang="ts">
    import * as Sidebar from "@/components/ui/sidebar";
    import PartList from "@/components/part-list/PartList.svelte";

    let { children } = $props();

    
</script>

<div class="h-full flex flex-row">
    <PartList
        baseUrl="/data-prepare/process-database/"
    />
    <div class="w-full h-full">
        {@render children?.()}
    </div>
</div>
