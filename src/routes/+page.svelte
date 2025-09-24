<script lang="ts">
import { toast } from "svelte-sonner";
</script>


<div class="">
    <button onclick={() => {
        toast.success("Success")
    }}>Button</button>
</div>
