<script lang="ts">
    import { Input } from "$lib/components/ui/input";
    import { Button } from "$lib/components/ui/button";
    import { Trash2 } from "lucide-svelte";
    import EditArea from "@/components/editor/EditArea.svelte";

    interface Props {
        title?: string;
        content?: string;
        onRemove?: () => void;
        autocompleteKeys: string[];
    }

    let { title = $bindable("标题"), content = $bindable(), onRemove, autocompleteKeys }: Props =
        $props();

</script>

<div class="flex flex-col overflow-hidden mb-4 w-full rounded">
    <!-- Title -->
    <div class="flex flex-row items-center bg-bg-highlight pr-4">
        <Input
            bind:value={title}
            class="text-lg font-semibold bg-transparent border-none py-2 px-4 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <Button
            variant="destructive"
            size="icon"
            onclick={onRemove}
            class="ml-auto rounded-xs"
        >
            <Trash2 />
        </Button>
    </div>
    <EditArea bind:value={content} class="min-h-24 px-4 py-2 border rounded-t-none" {autocompleteKeys} />
</div>
