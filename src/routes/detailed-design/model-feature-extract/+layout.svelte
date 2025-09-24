<script lang="ts">
    import TopNav from "@/components/top-nav/TopNav.svelte";

    let { children } = $props();
</script>

<div class="flex flex-col h-full w-full">
    <TopNav />
    {@render children()}
</div>
