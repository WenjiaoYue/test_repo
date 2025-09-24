import { browser } from "$app/environment";
import type { Part } from "@/services/part_list.svelte.js";

export class DbListService {
    // 存储键
    private storageKey: string;
    private selectedPartKey: string;

    // 状态
    checkedById = $state<Record<string, boolean>>({});
    draftCheckedById = $state<Record<string, boolean>>({});
    isDialogOpen = $state(false);
    query = $state("");
    editingPartId = $state<string | null>(null);
    editingName = $state("");
    deleteDialogOpen = $state(false);
    partToDelete = $state<Part | null>(null);

    constructor(baseUrl: string) {
        this.storageKey = `dblist-${baseUrl.replace(/\//g, '-')}`;
        this.selectedPartKey = `selected-part-${baseUrl.replace(/\//g, '-')}`;
        this.checkedById = this.loadFromStorage();
    }

    // 从 localStorage 加载数据
    private loadFromStorage(): Record<string, boolean> {
        if (!browser) return {};
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {};
        } catch {
            return {};
        }
    }

    // 保存到 localStorage
    saveToStorage() {
        if (!browser) return;
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.checkedById));
        } catch (e) {
            console.warn('Failed to save to localStorage:', e);
        }
    }

    // 保存当前选中的零件ID
    saveSelectedPart(partId: string) {
        if (!browser) return;
        try {
            localStorage.setItem(this.selectedPartKey, partId);
        } catch (e) {
            console.warn('Failed to save selected part:', e);
        }
    }

    // 获取上次选中的零件ID
    getLastSelectedPart(): string | null {
        if (!browser) return null;
        try {
            return localStorage.getItem(this.selectedPartKey);
        } catch {
            return null;
        }
    }

    // 开始重命名
    startRename(part: Part) {
        this.editingPartId = part.id;
        this.editingName = part.name;
    }

    // 确认重命名
    confirmRename(part: Part) {
        if (this.editingName.trim() && this.editingName.trim() !== part.name) {
            part.name = this.editingName.trim();
        }
        this.editingPartId = null;
        this.editingName = "";
    }

    // 取消重命名
    cancelRename() {
        this.editingPartId = null;
        this.editingName = "";
    }

    // 开始删除（显示确认弹窗）
    startDelete(part: Part) {
        this.partToDelete = part;
        this.deleteDialogOpen = true;
    }

    // 确认删除（取消选择零件）
    confirmDelete(currentPartId?: string) {
        if (this.partToDelete) {
            // 从选中状态中取消勾选
            const updatedChecked = { ...this.checkedById };
            updatedChecked[this.partToDelete.id] = false;
            this.checkedById = updatedChecked;

            // 从草稿状态中取消勾选
            const updatedDraft = { ...this.draftCheckedById };
            updatedDraft[this.partToDelete.id] = false;
            this.draftCheckedById = updatedDraft;

            // 保存到 localStorage
            this.saveToStorage();

            // 如果删除的部分是当前选中的零件，更新选中项为 ID 1
            if (this.partToDelete.id === this.getLastSelectedPart()) {
                this.saveSelectedPart("1");  // 设置选中项为 ID 1

                // 更新 URL 将 partId 设置为 1
                if (window.location.pathname.includes(this.partToDelete.id)) {
                    const newUrl = window.location.pathname.replace(`/${this.partToDelete.id}`, '/1');
                    window.history.replaceState({}, '', newUrl);  // 使用 replaceState 来替换当前 URL
                }
            } else {
                // 清除选中的零件 ID 并返回零件列表页
                if (window.location.pathname.includes(this.partToDelete.id)) {
                    // 如果当前 URL 包含被取消选择的零件 ID
                    const newUrl = window.location.pathname.replace(`/${this.partToDelete.id}`, '');
                    window.history.replaceState({}, '', newUrl);  // 使用 replaceState 来替换当前 URL
                }
            }
        }

        // 重置状态
        this.partToDelete = null;
        this.deleteDialogOpen = false;
    }

    // 取消删除
    cancelDelete() {
        this.partToDelete = null;
        this.deleteDialogOpen = false;
    }

    // 处理重命名输入框的键盘事件
    handleRenameKeydown(event: KeyboardEvent, part: Part) {
        if (event.key === 'Enter') {
            this.confirmRename(part);
        } else if (event.key === 'Escape') {
            this.cancelRename();
        }
    }

    // 弹窗相关方法
    openDialog() {
        this.draftCheckedById = { ...this.checkedById };
        this.query = "";
        this.isDialogOpen = true;
    }

    setAll(list: Part[], value: boolean) {
        // 创建新对象保证响应式更新
        const updated = { ...this.draftCheckedById };
        for (const p of list) updated[p.id] = value;
        this.draftCheckedById = updated;
    }

    // 基于组件 Checkbox 的变更处理（onCheckedChange 返回 boolean | 'indeterminate'）
    setDraftFor(id: string, v: boolean | "indeterminate") {
        const next = v === true; // 统一成 boolean
        this.draftCheckedById = { ...this.draftCheckedById, [id]: next };
    }

    toggleDraft(id: string) {
        const next = !this.draftCheckedById[id];
        this.draftCheckedById = { ...this.draftCheckedById, [id]: next };
    }

    // 修改后的 apply/cancel：
    applyDraft() {
        this.checkedById = { ...this.draftCheckedById };
        this.saveToStorage(); // 保存到 localStorage
        this.isDialogOpen = false;
    }

    cancelDraft() {
        this.isDialogOpen = false; // 直接关闭，草稿不写回
    }

    // items 变化时保证 key 存在（仅在确有新增 id 时写入，避免无限循环）
    ensureKeysExist(items: Part[]) {
        const added: string[] = [];
        for (const p of items) {
            if (this.checkedById[p.id] === undefined || this.draftCheckedById[p.id] === undefined) {
                added.push(p.id);
            }
        }
        if (added.length === 0) return; // 无新增，不写入，避免额外更新

        const updatedChecked = { ...this.checkedById };
        const updatedDraft = { ...this.draftCheckedById };
        for (const id of added) {
            if (updatedChecked[id] === undefined) updatedChecked[id] = false;
            if (updatedDraft[id] === undefined) updatedDraft[id] = updatedChecked[id];
        }
        this.checkedById = updatedChecked;
        this.draftCheckedById = updatedDraft;
    }

    // 获取选中的零件
    getSelectedParts(items: Part[]): Part[] {
        return items.filter((p) => this.checkedById[p.id]);
    }

    // 获取过滤后的零件
    getFilteredParts(items: Part[]): Part[] {
        return this.query.trim() === ""
            ? items
            : items.filter((p) =>
                [p.name, p.id].some((t) => String(t).toLowerCase().includes(this.query.toLowerCase()))
            );
    }
}