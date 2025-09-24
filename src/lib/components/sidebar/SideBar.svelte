<script lang="ts">
    import { sidebarData } from "$lib/config/sidebar";
    import * as Sidebar from "@/components/ui/sidebar";

    import { toggleMode } from "mode-watcher";
    import { Moon, Settings, Sun } from "lucide-svelte";
    import { Button } from "@/components/ui/button";
    import * as Collapsible from "@/components/ui/collapsible";
    import SearchForm from "@/components/search-form/SearchForm.svelte";
    import ItemList from "@/components/sidebar/ItemList.svelte";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import SettingsButton from "../settings/Settings.svelte";
</script>

<Sidebar.Root collapsible="none" class="border-r min-w-52 w-52">
    <Sidebar.Header>
        <p class="font-medium text-xl p-2">智能工艺设计平台</p>
    </Sidebar.Header>
    <Sidebar.Separator class="mb-2" />
    <ScrollArea class="h-full">
        <Sidebar.Content>
            <SearchForm />
            <ItemList items={sidebarData.menuItems} />
        </Sidebar.Content>
    </ScrollArea>

    <Sidebar.Separator />
    <Sidebar.Footer>
        <div class="flex flex-row justify-between items-center">
            <SettingsButton />

            <Button onclick={toggleMode} variant="ghost" size="icon">
                <Sun
                    class="rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0"
                />
                <Moon
                    class="absolute rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
                />
            </Button>
        </div>
    </Sidebar.Footer>
</Sidebar.Root>
