<script lang="ts">
    import { cn } from "@/utils/utils.js";
    import { AutocompleteService } from "@/components/editor/autocomplete.svelte.js";
    import { onMount } from "svelte";

    let { value = $bindable(), class: className, placeholder, autocompleteKeys }: {
        value?: string,
        class?: string,
        placeholder?: string,
        autocompleteKeys: string[]
    } = $props();

    let textarea: HTMLTextAreaElement;

    onMount(() => {
        setupTextareaAutocomplete(textarea);
    });

    function setupTextareaAutocomplete(textareaNode: HTMLTextAreaElement) {
        let autocompleteService: AutocompleteService = new AutocompleteService(
            textareaNode,
            autocompleteKeys,
        );
        // update autocomplete keys
        $effect(() => {
            // initAutocomplete();
            autocompleteService.autocompleteKeys = autocompleteKeys;
            console.log(autocompleteKeys);
        })

        return {
            // FIXME: destroy seems to be never called
            // may have memory leak problem?
            destroy() {
                autocompleteService?.destroy();
            },
        };
    }
</script>

<textarea
        bind:this={textarea}
        bind:value={value}
        oninput={(e) => {
                           const target = e.target as HTMLTextAreaElement;
                           target.style.height = "auto";
                           target.style.height = target.scrollHeight + "px";
                        }}
        placeholder={placeholder}
        class={cn(
                    "bg-background ring-offset-background rounded-xs",
                    "placeholder:text-muted-foreground focus-visible:ring-0 focus:border",
                    "w-full min-h-full",
                    "text-base focus-visible:outline-hidden focus-visible:ring-0",
                    "w-full text-lg resize-none overflow-hidden",
                    "hover:border",
                    className
        )}
        rows={1}
></textarea>
