<script lang="ts">
    import { ScrollArea } from "../ui/scroll-area";
    import SearchForm from "@/components/search-form/SearchForm.svelte";
    import { ChevronRight } from "lucide-svelte";
    import { cn } from "@/utils/utils";

    interface Props {
        data?: any;
        searchable?: boolean;
    }

    let { data = {}, searchable = true }: Props = $props();

    // State variables
    let currentPath: (string | number)[] = $state([
        "geometry_sets",
        5,
        "parameters",
    ]);
    let selectedNode: any = $state(null);
    let searchTerm = $state("");

    const sampleData = {
        name: "1",
        age: 11,
        address: {
            street: "123",
            coordinates: {
                lat: 40.7128,
                lng: -74.006,
            },
        },
        isActive: true,
    };

    let currentData = $derived(
        Object.keys(data).length > 0 ? data : null
    );

    function getDataType(value: any): string {
        if (value === null) return "null";
        if (Array.isArray(value)) return "array";
        if (typeof value === "object") return "object";
        if (typeof value === "string") return "string";
        if (typeof value === "number") return "number";
        if (typeof value === "boolean") return "boolean";
        return "unknown";
    }

    function getChildCount(value: any): number {
        if (Array.isArray(value)) {
            return value.length;
        } else if (value && typeof value === "object") {
            return Object.keys(value).length;
        }
        return 0;
    }

    function getDisplayNameForPath(pathArray: (string | number)[]): string {
        if (pathArray.length === 0) return "";

        const lastSegment = pathArray[pathArray.length - 1];

        // 如果最后一个段是数字索引，尝试获取对应的name字段
        if (typeof lastSegment === "number") {
            const parentPath = pathArray.slice(0, -1);
            const parentData = getValueAtPath(currentData, parentPath);

            if (Array.isArray(parentData) && parentData[lastSegment]) {
                const item = parentData[lastSegment];
                if (
                    item &&
                    typeof item === "object" &&
                    !Array.isArray(item) &&
                    item.name
                ) {
                    return item.name;
                }
            }
        }

        return String(lastSegment);
    }

    function getValueAtPath(obj: any, path: (string | number)[]): any {
        return path.reduce((current, key) => current && current[key], obj);
    }

    function filterItems(items: any[]): any[] {
        if (!searchTerm) return items;
        return items.filter(
            (item) =>
                item.key
                    .toString()
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                (typeof item.value === "string" &&
                    item.value.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }

    function formatValue(value: any, type: string): string {
        if (type === "string") return `"${value}"`;
        if (type === "null") return "null";
        return value.toString();
    }

    function handleItemClick(item: any): void {
        if (item.type === "object" || item.type === "array") {
            currentPath = item.path;
        } else {
            currentPath = item.path.slice(0, -1);
        }
        selectedNode = item;
    }

    function handleBreadcrumbClick(index: number): void {
        currentPath = currentPath.slice(0, index);
    }

    let columns = $derived.by(() => {
        const cols: any[] = [];

        for (let i = 0; i <= currentPath.length; i++) {
            const pathToHere = currentPath.slice(0, i);
            const dataAtPath = getValueAtPath(currentData, pathToHere);

            if (
                dataAtPath &&
                typeof dataAtPath === "object" &&
                !Array.isArray(dataAtPath)
            ) {
                const items = Object.entries(dataAtPath).map(
                    ([key, value]) => ({
                        key,
                        value,
                        type: getDataType(value),
                        path: [...pathToHere, key],
                    })
                );

                cols.push({
                    path: pathToHere,
                    items: filterItems(items),
                    title:
                        pathToHere.length === 0
                            ? "Root"
                            : String(pathToHere[pathToHere.length - 1]),
                });
            } else if (Array.isArray(dataAtPath)) {
                const items = dataAtPath.map((value, index) => {
                    let displayKey = index.toString();
                    if (
                        value &&
                        typeof value === "object" &&
                        !Array.isArray(value) &&
                        (value as any).name
                    ) {
                        displayKey = (value as any).name;
                    }
                    return {
                        key: displayKey,
                        value,
                        type: getDataType(value),
                        path: [...pathToHere, index],
                    };
                });

                cols.push({
                    path: pathToHere,
                    items: filterItems(items),
                    title:
                        pathToHere.length === 0
                            ? "Root"
                            : String(pathToHere[pathToHere.length - 1]),
                });
            }
        }

        return cols;
    });
</script>

<div class="w-full h-full flex flex-col">
    <!--BreadCrumbs-->
    <div class="flex flex-row justify-between border-b">
        <div class="flex flex-row items-center gap-0.5 text-sm text-gray-400">
            <button
                class="px-2 py-1 rounded-xs hover:text-primary font-semibold"
                onclick={() => handleBreadcrumbClick(0)}
                >Root
            </button>
            {#each currentPath as segment, index}
                <ChevronRight strokeWidth={2} class="w-4 h-4" />
                <button
                    class="cursor-pointer px-2 py-1 rounded-sm transition-colors hover:text-primary"
                    onclick={() => handleBreadcrumbClick(index + 1)}
                >
                    {getDisplayNameForPath(currentPath.slice(0, index + 1))}
                </button>
            {/each}
        </div>
        {#if searchable}
            <SearchForm
                class="bg-sidebar"
                oninput={(e) => {
                    searchTerm = (e.target as HTMLInputElement)?.value;
                }}
            />
        {/if}
    </div>

    <div class="flex flex-row h-full">
        <ScrollArea
            class="w-[calc(100vw-39rem)] h-full"
            orientation="horizontal"
        >
            <div class="flex flex-row h-full">
                <!-- Column -->
                <div class="flex flex-row overflow-y-hidden">
                    {#each columns as column}
                        <ScrollArea
                            class="h-[calc(100vh-5.2rem)] border-r w-56"
                        >
                            <div class="flex flex-col">
                                <!-- Node -->
                                {#each column.items as item}
                                    {@const isActive =
                                        selectedNode &&
                                        selectedNode.path.join(".") ===
                                            item.path.join(".")}
                                    <button
                                        class={cn(
                                            "flex justify-between items-center w-full px-4 rounded-xs h-16",
                                            isActive
                                                ? "bg-bg-highlight"
                                                : "hover:bg-bg-highlight/20"
                                        )}
                                        onclick={() => handleItemClick(item)}
                                    >
                                        <div
                                            class="flex items-start flex-1 min-w-0"
                                        >
                                            <div
                                                class="flex-1 min-w-0 text-left"
                                            >
                                                <div class="mb-0.5 break-words">
                                                    {item.key}
                                                </div>
                                                {#if item.type !== "object" && item.type !== "array"}
                                                    <div
                                                        class="text-xs text-gray-400 font-mono break-words"
                                                    >
                                                        {formatValue(
                                                            item.value,
                                                            item.type
                                                        )}
                                                    </div>
                                                {/if}
                                            </div>
                                            {#if item.type === "object" || item.type === "array"}
                                                <div
                                                    class="bg-blue- px-1.5 py-0.5 rounded-full text-xs font-medium ml-2 shrink-0"
                                                >
                                                    {getChildCount(item.value)}
                                                </div>
                                            {/if}
                                        </div>
                                    </button>
                                {/each}
                            </div>
                        </ScrollArea>
                    {/each}
                </div>
                <!-- <p class="whitespace-nowrap shrink-0 p-4">text</p> -->
            </div>
        </ScrollArea>

        <div class="shrink-0 w-48 h-full bg-sidebar border-l">
            {#if selectedNode}
                <div class="min-w-48 flex flex-col ml-auto">
                    <div class="p-5 border-b border-gray-700">
                        <h3 class="text-base font-semibold">细节信息</h3>
                    </div>
                    <div class="p-5 flex-1">
                        <div class="mb-4">
                            <div
                                class="text-xs font-semibold text-gray-400 uppercase mb-1"
                            >
                                节点名称:
                            </div>
                            <div class="text-sm text-gray-300 break-words">
                                {selectedNode.key}
                            </div>
                        </div>
                        <div class="mb-4">
                            <div
                                class="text-xs font-semibold text-gray-400 uppercase mb-1"
                            >
                                节点类型:
                            </div>
                            <div class="text-sm">
                                <span
                                    class="bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-sm text-xs font-medium uppercase"
                                >
                                    {selectedNode.type}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            {/if}
        </div>
    </div>
</div>
