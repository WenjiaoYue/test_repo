<script lang="ts">
    import * as Dialog from "@/components/ui/dialog";
    import { Settings } from "@lucide/svelte";
    import { Button, buttonVariants } from "../ui/button";
    import { Label } from "../ui/label";
    import { Input } from "../ui/input";
    import * as Select from "@/components/ui/select";
    import { onMount } from "svelte";
    import { getCatiaConfig, setCatiaConfig } from "@/stores/catia_config";
    import { getApiConfig, setApiConfig, type Api_config } from "@/stores/api_config";

    const catiaVersions = [
        { value: "B20", label: "V5-R20" },
        { value: "B28", label: "V5-R2018" },
        { value: "B30", label: "V5-R2020" },
    ];

    let catiaInstallDir: string = $state("");
    let catiaEnvPath: string = $state("");
    let selectedVersion: string = $state("B20");
    
    // API 配置状态
    let apiBaseUrl: string = $state("");
    let apiTimeout: number = $state(10000);

    $inspect(catiaEnvPath);
    $inspect(catiaInstallDir);

    const triggerContent = $derived(
        catiaVersions.find((f) => f.value === selectedVersion)?.label ??
            "选择Catia版本"
    );

    onMount(async () => {
        const config = await getCatiaConfig();
        catiaInstallDir = config!.catiaInstallDir;
        catiaEnvPath = config!.catiaVersion;
        
        // 加载 API 配置
        const apiConfig = await getApiConfig();
        if (apiConfig) {
            apiBaseUrl = apiConfig.baseUrl;
            apiTimeout = apiConfig.timeout;
        }
    });
</script>

<Dialog.Root>
    <Dialog.Trigger class={buttonVariants({ variant: "ghost", size: "icon" })}>
        <Settings />
    </Dialog.Trigger>
    <Dialog.Content class="sm:max-w-[700px]">
        <Dialog.Header>
            <Dialog.Title>参数设置</Dialog.Title>
        </Dialog.Header>
        <div class="grid gap-6 py-4">
            <!-- Catia 配置部分 -->
            <div class="space-y-4">
                <h3 class="text-lg font-semibold">Catia 配置</h3>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label for="execPath" class="text-right">Catia安装路径</Label>
                    <Input id="execPath" bind:value={catiaInstallDir} class="col-span-3 text-left" />
                </div>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label for="path" class="text-right">Catia版本</Label>
                    <Select.Root
                        type="single"
                        name="catia-version"
                        bind:value={selectedVersion}
                    >
                        <Select.Trigger class="w-[180px]">
                            {triggerContent}
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Group>
                                {#each catiaVersions as version (version.value)}
                                    <Select.Item
                                        value={version.value}
                                        label={version.label}
                                    />
                                {/each}
                            </Select.Group>
                        </Select.Content>
                    </Select.Root>
                </div>
            </div>

            <!-- API 配置部分 -->
            <div class="space-y-4">
                <h3 class="text-lg font-semibold">API 配置</h3>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label for="apiBaseUrl" class="text-right">API 基础地址</Label>
                    <Input 
                        id="apiBaseUrl" 
                        bind:value={apiBaseUrl} 
                        placeholder="http://127.0.0.1:8080"
                        class="col-span-3 text-left" 
                    />
                </div>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label for="apiTimeout" class="text-right">请求超时(毫秒)</Label>
                    <Input 
                        id="apiTimeout" 
                        type="number"
                        bind:value={apiTimeout} 
                        min="1000"
                        max="60000"
                        class="col-span-3 text-left" 
                    />
                </div>
            </div>
        </div>
        <Dialog.Footer>
            <Dialog.Close>
                <Button>取消</Button>
            </Dialog.Close>
            <Dialog.Close>
                <Button disabled={false} class="" onclick={async () => {
                    // 保存 Catia 配置
                    await setCatiaConfig({
                        catiaInstallDir: catiaInstallDir, 
                        catiaVersion: selectedVersion
                    });
                    
                    // 保存 API 配置
                    await setApiConfig({
                        baseUrl: apiBaseUrl,
                        timeout: apiTimeout
                    });
                }}
                    >确认</Button
                >
            </Dialog.Close>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
