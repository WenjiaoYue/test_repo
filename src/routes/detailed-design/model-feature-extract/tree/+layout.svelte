<script lang="ts">
    import { open } from '@tauri-apps/plugin-dialog';
    import { Command } from '@tauri-apps/plugin-shell';

    import * as Sidebar from "@/components/ui/sidebar";

    import PartList from "@/components/part-list/PartList.svelte";

    let { children } = $props();


    async function onAddItem() {
        console.log('coming');
        
        const picked = await open({ directory: false, multiple: false,
            filters: [{ name: "只允许 catia 文件", extensions: ["CATPart", "CATProduct"] }]
        });
        if (!picked) return;
        const path = Array.isArray(picked) ? picked[0] : picked;
        console.log('path', path);
        
        const cmd = Command.create("fetch_catia_file", [path]);
        const result = await cmd.execute(); 
        console.log("sidecar result:", result);
        // TODO -- 换成result的结果
        partList.push(testListData(1)[0])

  }
</script>

<div class="flex flex-row h-full w-full overflow-hidden">
    <PartList baseUrl="/detailed-design/model-feature-extract/tree/" enableLoadingState={true} />
    <div class="w-full h-full">
        {@render children()}
    </div>
</div>