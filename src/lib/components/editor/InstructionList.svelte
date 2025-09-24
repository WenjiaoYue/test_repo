<script lang="ts">

    import type { InstructionRow } from "@/services/instruction.svelte.js";
    import EditArea from "@/components/editor/EditArea.svelte";

    let { rows = $bindable(), autocompleteKeys }: { rows: InstructionRow[], autocompleteKeys: string[] } = $props();
</script>

<div class="flex flex-col border border-b-0 rounded-xs overflow-hidden">
    <!-- Title -->
    <div class="flex flex-row bg-bg-highlight">
        <h4 class="text-lg font-semibold py-2 px-4">工作内容</h4>
    </div>
    <div class="flex flex-row items-center text-base font-semibold bg px-4 py-2 bg-sidebar">
        <p class="w-24">Unite</p>
        <p class="w-24">Kind</p>
        <p class="w-24">OP_No</p>
        <p class="flex-1">Work Description</p>
        <p class="w-24">Tools</p>
        <p class="w-24">Work</p>
    </div>
    <div class="flex flex-col">
        {#each rows as row}
            <div class="flex flex-row text-base border-b px-4 py-2 min-h-32">
                <div class="w-24 px-2">
                    <EditArea bind:value={row.unite} {autocompleteKeys} />
                </div>
                <div class="w-24 px-2">
                    <EditArea bind:value={row.kind} {autocompleteKeys} />
                </div>
                <div class="w-24 px-2">
                    <EditArea bind:value={row.op_no} {autocompleteKeys} />
                </div>
                <div class="flex-1 px-2">
                    <EditArea bind:value={row.work_description} {autocompleteKeys} />
                </div>
                <div class="w-24 px-2">
                    <EditArea bind:value={row.tools} {autocompleteKeys} />
                </div>
                <div class="w-24 px-2">
                    <EditArea bind:value={row.work} {autocompleteKeys} />
                </div>
            </div>
        {/each}
    </div>
</div>
