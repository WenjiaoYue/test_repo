import { Store } from "@tauri-apps/plugin-store";

export interface Catia_config {
    catiaInstallDir: string;
    catiaVersion: string;
}

const defaultSettings: Catia_config = {
    catiaInstallDir:
        "C:/Program Files/Dassault Systemes/B20",
    catiaVersion: "B20",
};

const configFileName = "catiaConfig.json";
const configKey = "catiaConfig";

export async function initCatiaConfig(): Promise<Catia_config | undefined> {
    const store = await Store.load(configFileName);
    if(store)

    try {
        const config = await store?.get<Catia_config>(configKey);

        if (config) {
            return config;
        } else {
            await store.set(configKey, defaultSettings);
            await store.save();
            console.log("Saved");

            return defaultSettings;
        }
    } catch (error) {
        console.error("Failed to initialize config:", error);
        return defaultSettings;
    }
}

export async function getCatiaConfig(): Promise<Catia_config | undefined> {
    const store = await Store.load(configFileName);
    const config = await store?.get<Catia_config>(configKey);

    return config;
}

export async function setCatiaConfig(config: Catia_config) {
    const store = await Store.load(configFileName);
    await store.set(configKey, config);
    await store.save()
}
