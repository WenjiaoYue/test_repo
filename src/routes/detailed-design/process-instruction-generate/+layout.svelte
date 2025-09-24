<script lang="ts">
    import * as Sidebar from '@/components/ui/sidebar';
    import PartList from "@/components/part-list/PartList.svelte";

    let { children } = $props();
</script>


<Sidebar.Provider class="h-full">
    <PartList baseUrl="/detailed-design/process-instruction-generate/" />
    <div class="w-full h-full">
        {@render children?.()}
    </div>
</Sidebar.Provider>