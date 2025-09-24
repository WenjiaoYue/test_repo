<script lang="ts">
    import ToolBar from "$lib/components/editor/ToolBar.svelte";
    import { page } from "$app/state";
    import { Button } from "@/components/ui/button";
    import { ScrollArea } from "@/components/ui/scroll-area";
    import * as Tooltip from "$lib/components/ui/tooltip";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
    import InfoBlock from "@/components/editor/InfoBlock.svelte";
    import InstructionJson from "@/services/instruction.svelte.js";
    import InstructionList from "@/components/editor/InstructionList.svelte";
    import { openJsonFile, saveJsonFileWithDialog } from "@/utils/file_system";
    import { Download, FilePen, CloudUpload, FileUp, LoaderCircle, NotepadTextDashed, Plus } from "@lucide/svelte";
    import { ErrorHandler, withErrorHandling } from "@/utils/error-handler";
    import AutocompleteList from "@/services/autocomplete_list.svelte.js";

    // 防止重复操作的状态管理
    let isOperating = $state(false);

    // 处理打开文件
    const onOpenFile = withErrorHandling(async () => {
        if (isOperating) return;
        isOperating = true;
        try {
        const jsonData = await openJsonFile();
        currentInstruction.loadFromJson(jsonData);
        } finally {
            isOperating = false;
        }
    }, "onOpenFile");

    const onUploadTemplate = withErrorHandling(async () => {
        if (isOperating) return;
        ErrorHandler.info("功能开发中", "上传模板功能即将上线");
    }, "onUploadTemplate");

    const onUploadInstruction = withErrorHandling(async () => {
        if (isOperating) return;
        ErrorHandler.info("功能开发中", "上传指令功能即将上线");
    }, "onUploadInstruction");

    const onGenerateInstruction = withErrorHandling(async () => {
        if (isGenerating || isOperating) return;
        isGenerating = true;
        try {
            await currentInstruction.generateInstruction();
        } catch (error) {
            throw error;
        } finally {
            isGenerating = false;
        }
    }, "onGenerateInstruction");

    const onExportTemplate = withErrorHandling(async () => {
        if (isOperating) return;
        isOperating = true;
        try {
            const timestamp = new Date().toISOString().slice(0, 10);
            const defaultFileName = `${ page.params.partId || 'instruction' }_指令模板_${ timestamp }.json`;

            await saveJsonFileWithDialog(currentInstruction.combineInstructionJson(), defaultFileName);
        } catch (error) {
            throw error;
        } finally {
            isOperating = false;
        }
    }, "onExportTemplate");

    const onExportInstruction = withErrorHandling(async () => {
        if (isOperating) return;
        isOperating = true;
        try {
            const timestamp = new Date().toISOString().slice(0, 10);
            const defaultFileName = `${ page.params.partId || 'instruction' }_工艺指令_${ timestamp }.json`;

            await onGenerateInstruction().then(async () => {
                await saveJsonFileWithDialog(currentInstruction.combineInstructionJson(), defaultFileName)
            })

        } catch (error) {
            throw error;
        } finally {
            isOperating = false;
        }
    }, "onExportInstruction");

        const tools = [
        {
            name: "open_local",
            icon: FilePen,
            tooltip: "打开本地文件",
            action: onOpenFile
        },
        {
            name: "export_template",
            icon: NotepadTextDashed,
            tooltip: "保存模板到本地",
            action: onExportTemplate
        },
        {
            name: "export_instruction",
            icon: Download,
            tooltip: "保存指令到本地",
            action: onExportInstruction
        },
        {
            name: "upload_template",
            icon: FileUp,
            tooltip: "上传指令模板",
            action: onUploadTemplate
        },
        {
            name: "upload_instruction",
            icon: CloudUpload,
            tooltip: "上传指令",
            action: onUploadInstruction
        }
    ]

    // Part list set
    const autocompleteList = new AutocompleteList("");
    const instructionList = new Map<string, InstructionJson>();
    let currentInstruction = $state<InstructionJson>(new InstructionJson(page.params.partId || ''));

    let isGenerating = $state(false);

    // 监听partId变化，更新当前instructionJson实例
    $effect(() => {
        const currentPartId = page.params.partId || '';
        if (!instructionList.has(currentPartId)) {
            instructionList.set(currentPartId, new InstructionJson(currentPartId));
        }
        currentInstruction = instructionList.get(currentPartId)!;
    });

    // 监听partId变化，设置当前partId并获取自动补全keys
    $effect(() => {
        autocompleteList.partId = currentInstruction.partId;
    });
</script>

<div class="flex flex-col h-full">
    <!-- Toolbar -->
    <ToolBar tools={tools}>
        <Tooltip.Root>
            <Tooltip.Trigger>
                <Button onclick={onGenerateInstruction} variant="outline" disabled={isGenerating}
                        class="ml-auto rounded-none text-emerald-600 dark:text-emerald-400">
                    {#if isGenerating}
                        <LoaderCircle class="animate-spin" />
                    {/if}
                    生成指令
                </Button>
            </Tooltip.Trigger>
            <!--            <Tooltip.Content>-->
            <!--                <p>生成带占位符替换的指令</p>-->
            <!--            </Tooltip.Content>-->
        </Tooltip.Root>

        <!-- 模板文件下拉列表 -->
        <!--        <DropdownMenu.Root>-->
        <!--            <DropdownMenu.Trigger>-->
        <!--                <Button-->
        <!--                        variant="outline"-->
        <!--                        class="h-8"-->
        <!--                        onclick={() => instructionService.fetchTemplates()}-->
        <!--                        disabled={instructionService.isLoadingTemplates}-->
        <!--                >-->
        <!--                    {instructionService.selectedTemplate || "选择模板"}-->
        <!--                    <ChevronDown class="w-4 h-4 ml-2" />-->
        <!--                </Button>-->
        <!--            </DropdownMenu.Trigger>-->
        <!--            <DropdownMenu.Content class="w-48">-->
        <!--                {#if instructionService.isLoadingTemplates}-->
        <!--                    <DropdownMenu.Item disabled>加载中...</DropdownMenu.Item>-->
        <!--                {:else if instructionService.templates.length === 0}-->
        <!--                    <DropdownMenu.Item disabled>暂无模板</DropdownMenu.Item>-->
        <!--                {:else}-->
        <!--                    {#each instructionService.templates as template}-->
        <!--                        <DropdownMenu.Item-->
        <!--                                onclick={() =>-->
        <!--                                instructionService.selectTemplate(template)}-->
        <!--                                class={instructionService.selectedTemplate ===-->
        <!--                            template-->
        <!--                                ? "bg-accent"-->
        <!--                                : ""}-->
        <!--                        >-->
        <!--                            {template}-->
        <!--                        </DropdownMenu.Item>-->
        <!--                    {/each}-->
        <!--                {/if}-->
        <!--            </DropdownMenu.Content>-->
        <!--        </DropdownMenu.Root>-->
    </ToolBar>

    <!-- Workspace -->
    <ScrollArea class="flex-1">
        <div class="flex flex-col p-8">
            <!-- InfoBlock -->
            {#each currentInstruction.infos as info (info.id)}
                <InfoBlock
                        bind:title={info.title}
                        bind:content={info.content}
                        onRemove={() => currentInstruction.removeInfo(info.id)}
                        autocompleteKeys={autocompleteList.autocompleteKeys}
                />
            {/each}
            <Button onclick={() => currentInstruction.addInfo()} variant="ghost" class="w-fit mb-4">
                <Plus class="w-4 h-4" />
                <p>添加信息</p>
            </Button>

            <!-- Instruction block -->
            <InstructionList bind:rows={currentInstruction.instructions} autocompleteKeys={autocompleteList.autocompleteKeys} />
            <Button
                    onclick={() => currentInstruction.addInstructionRow()}
                    variant="ghost"
                    class="w-fit"
            >
                <Plus class="w-4 h-4" />
                <p>添加工作内容</p>
            </Button>
        </div>
    </ScrollArea>
</div>
