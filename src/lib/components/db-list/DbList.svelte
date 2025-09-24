<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import { Checkbox } from "$lib/components/ui/checkbox/index.js"; // 改用组件版 Checkbox
    import { Edit2, Check, X, Trash2 } from "lucide-svelte";
  
    import * as Sidebar from "@/components/ui/sidebar";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import { Component, Plus } from "lucide-svelte";
    import { page } from "$app/state";
    import { testListData, type Part } from "@/services/part_list.svelte.js";
    import { DbListService } from "@/services/db_list.svelte.js";

    let { items, baseUrl }: { items: Part[]; baseUrl: string } = $props();
  
    // 创建服务实例
    const dbListService = new DbListService(baseUrl);
  
    // 只保留已提交选择的项用于 Sidebar
    const selectedParts = $derived(dbListService.getSelectedParts(items));
    const selectedCount = $derived(selectedParts.length);
  
    // 弹窗内的过滤视图
    const filtered = $derived(dbListService.getFilteredParts(items));
  
    // 弹窗打开时，用已提交状态覆盖草稿；关闭时不做任何写回（等按钮事件处理）
    // 仅在 isDialogOpen 从 false → true 时同步草稿，避免打开状态下每次更新都覆盖草稿
  let prevOpen = $state(false);
  $effect(() => {
    if (dbListService.isDialogOpen && !prevOpen) {
      dbListService.draftCheckedById = { ...dbListService.checkedById };
      dbListService.query = "";
    }
    prevOpen = dbListService.isDialogOpen;
  });
  
    // items 变化时保证 key 存在
    $effect(() => {
        dbListService.ensureKeysExist(items);
    });

    // 监听 checkedById 变化，自动保存
    $effect(() => {
        dbListService.saveToStorage();
    });
  </script>
  
  <Sidebar.Root collapsible="none" class="border-r h-full w-64">
    <Sidebar.Header class="flex flex-row items-center justify-between gap-0">
        <div class="flex flex-row items-center gap-0">
            <Component class="w-4 h-4" />
            <p class="font-semibold text-base p-2">零件列表</p>
        </div>
  
        <!-- 用 Dialog 代替 DropdownMenu -->
        <Dialog.Root bind:open={dbListService.isDialogOpen}>
            <Dialog.Trigger class={buttonVariants({ variant: "outline-solid" })}>
                <Plus class="w-4 h-4" />
            </Dialog.Trigger>
  
            <Dialog.Content class="sm:max-w-[560px]">
                <Dialog.Header>
                    <Dialog.Title>选择零件</Dialog.Title>
                    <Dialog.Description>
                        勾选要显示在侧边栏的零件；点击"确认"后生效。
                    </Dialog.Description>
                </Dialog.Header>
  
                <div class="grid gap-4 py-2">
                    <!-- 搜索 & 批量操作 -->
                    <div class="flex items-center gap-2">
                        <Label for="search" class="text-sm text-muted-foreground">搜索</Label>
                        <Input id="search" placeholder="名称或 ID…" bind:value={dbListService.query} class="flex-1" />
                        <Button onclick={() => dbListService.setAll(filtered, true)}>全选</Button>
                        <Button onclick={() => dbListService.setAll(filtered, false)}>清空</Button>
                    </div>
  
                    <!-- 勾选清单（草稿） -->
                    <ScrollArea class="h-80 rounded-md border p-2">
                        <div class="space-y-1">
                            {#each filtered as part (part.id)}
                                <label
                                    class="flex items-center gap-3 rounded-md px-2 py-1 hover:bg-muted/70 cursor-pointer"
                                    onclick={(e) => {
                                        // 仅当直接点击容器而不是 Checkbox 本身时切换，避免重复触发
                                        if (!(e.target as HTMLElement).closest('[data-checkbox]')) {
                                            dbListService.toggleDraft(part.id);
                                        }
                                    }}
                                >
                                    <!-- ✅ 替换为组件 Checkbox：受控传入 checked，使用 onCheckedChange 同步到草稿状态 -->
                                    <span data-checkbox>
                                        <Checkbox
                                            checked={!!dbListService.draftCheckedById[part.id]}
                                            onCheckedChange={(v) => dbListService.setDraftFor(part.id, v)}
                                            aria-label={`选择 ${part.name}`}
                                        />
                                    </span>
  
                                    <span class="text-sm">{part.name}</span>
                                    <span class="ml-auto text-xs text-muted-foreground">{part.id}</span>
                                </label>
                            {/each}
  
                            {#if filtered.length === 0}
                                <div class="text-sm text-muted-foreground px-2 py-6">没有匹配的零件</div>
                            {/if}
                        </div>
                    </ScrollArea>
                </div>
  
                <Dialog.Footer>
                    <Button variant="ghost" onclick={() => dbListService.cancelDraft()}>取消</Button>
                    <Button onclick={() => dbListService.applyDraft()}>确认</Button>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog.Root>
    </Sidebar.Header>
  
    <ScrollArea class="h-full">
        <Sidebar.Content>
            <Sidebar.Menu>
                {#each selectedParts as part (part.name)}
                <Sidebar.MenuItem class={part.id === page.params.partId ? 'bg-bg-highlight/20' : ''}>
                    {@const isActive = part.id ? part.id === page.params.partId : false}
                        <div class="group relative">
                            <Sidebar.MenuButton 
                                isActive={isActive} 
                                class="rounded-xs px-3 w-full hover:bg-bg-highlight/20"
                                onclick={() => dbListService.saveSelectedPart(part.id)}
                            >
                                {#snippet child({props})}
                                    <a href={baseUrl + part.id} {...props} class="flex items-center gap-2 w-full">
                                        <Component class="w-4 h-4" />
                                        {#if dbListService.editingPartId === part.id}
                                            <input
                                                type="text"
                                                bind:value={dbListService.editingName}
                                                class="text-sm bg-transparent border-none outline-hidden flex-1 min-w-0"
                                                onkeydown={(e) => dbListService.handleRenameKeydown(e, part)}
                                                onblur={() => dbListService.confirmRename(part)}
                                                onclick={(e) => e.preventDefault()}
                                            />
                                        {:else}
                                            <span class="text-sm truncate flex-1 min-w-0">{part.name}</span>
                                        {/if}
                                    </a>
                                {/snippet}
                            </Sidebar.MenuButton>
                            
                            {#if dbListService.editingPartId === part.id}
                                <div class="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
                                    <button onclick={() => dbListService.confirmRename(part)} class="p-1 hover:bg-bg-highlight/20 rounded-sm">
                                        <Check class="w-3 h-3" />
                                    </button>
                                    <button onclick={dbListService.cancelRename} class="p-1 hover:bg-bg-highlight/20 rounded-sm">
                                        <X class="w-3 h-3" />
                                    </button>
                                </div>
                            {:else}
                                <div class="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onclick={() => dbListService.startRename(part)} 
                                        class="p-1 hover:bg-bg-highlight/20 rounded-sm"
                                        title="重命名"
                                    >
                                        <Edit2 class="w-3 h-3" />
                                    </button>
                                    <button 
                                        onclick={() => dbListService.startDelete(part)} 
                                        class="p-1 hover:bg-destructive/20 rounded-sm text-destructive"
                                        title="删除"
                                    >
                                        <Trash2 class="w-3 h-3" />
                                    </button>
                                </div>
                            {/if}
                        </div>
                    </Sidebar.MenuItem>
                {/each}
            </Sidebar.Menu>
        </Sidebar.Content>
    </ScrollArea>
  


    <Sidebar.Rail />
</Sidebar.Root>
  
<!-- 删除确认弹窗 -->
<Dialog.Root bind:open={dbListService.deleteDialogOpen}>
    <Dialog.Content class="sm:max-w-[425px]">
        <Dialog.Header>
            <Dialog.Title>取消选择</Dialog.Title>
            <Dialog.Description>
                您确定要取消选择零件 "{dbListService.partToDelete?.name}" 吗？
            </Dialog.Description>
        </Dialog.Header>
        
        <Dialog.Footer>
            <Button variant="ghost" onclick={dbListService.cancelDelete}>
                取消
            </Button>
            <Button onclick={() => dbListService.confirmDelete(page.params.partId)}>
                确认取消选择
            </Button>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>