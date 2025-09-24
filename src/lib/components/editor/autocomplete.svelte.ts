import AutocompleteDropdown from './AutocompleteDropdown.svelte';
import { mount, unmount } from 'svelte';

type AutocompleteState = {
    isOpen: boolean;
    query: string;
    selectedIndex: number;
    position: { top: number; left: number };
};

export class AutocompleteService {
    private container: HTMLDivElement | null = null;
    private component: any = null;
    private textarea: HTMLTextAreaElement;
    autocompleteKeys: string[] = $state([]);

    state: AutocompleteState = $state({
        isOpen: false,
        query: '',
        selectedIndex: 0,
        position: { top: 0, left: 0 }
    });

    constructor(
        textarea: HTMLTextAreaElement,
        autocompleteKeys: string[],
    ) {
        this.textarea = textarea;
        this.autocompleteKeys = autocompleteKeys;
        this.init();
    }

    private init() {
        this.createContainer();
        this.setupEventListeners();
    }

    private createContainer() {
        if (this.container) return;

        // 创建容器div
        this.container = document.createElement('div');
        this.container.style.position = 'fixed';
        this.container.style.top = '0';
        this.container.style.left = '0';
        this.container.style.pointerEvents = 'none';
        this.container.style.zIndex = '9999';
        document.body.appendChild(this.container);

        // 挂载Svelte组件
        this.mountComponent([]);
    }

    private mountComponent(filteredKeys: string[]) {
        if (this.component) {
            unmount(this.component);
        }

        const isVisible = this.state.isOpen && filteredKeys.length > 0;

        this.component = mount(AutocompleteDropdown, {
            target: this.container!,
            props: {
                items: filteredKeys,
                selectedIndex: this.state.selectedIndex,
                query: this.state.query,
                visible: isVisible,
                x: this.state.position.left,
                y: this.state.position.top,
                triggerElement: this.textarea,
                onselect: (event: CustomEvent<{ item: string; index: number }>) => {
                    this.selectAutocompleteItem(event.detail.index);
                },
                onclose: () => {
                    this.closeAutocomplete();
                },
                onIndexChange: (newIndex: number) => {
                    this.state.selectedIndex = newIndex;
                }
            }
        });
    }

    private getFilteredKeys(query: string) {
        return this.autocompleteKeys.filter(key =>
            key.toLowerCase().includes(query.toLowerCase())
        );
    }

    private updateAutocompleteDropdown() {
        if (!this.component || !this.state.isOpen) return;

        const filteredKeys = this.getFilteredKeys(this.state.query);

        // 重新挂载组件以更新props（位置由组件内部计算）
        this.mountComponent(filteredKeys);
    }

    private async selectAutocompleteItem(index: number) {
        const filteredKeys = this.getFilteredKeys(this.state.query);
        if (index >= 0 && index < filteredKeys.length) {
            const selectedKey = filteredKeys[index];
            await this.replaceCurrentBraces(selectedKey);
            this.closeAutocomplete();
        }
    }

    private async replaceCurrentBraces(selectedKey: string) {
        const value = this.textarea.value;
        const cursorPos = this.textarea.selectionStart;

        // 找到当前 { 的位置
        let braceStart = -1;
        let braceEnd = -1;

        // 向前查找 {
        for (let i = cursorPos - 1; i >= 0; i--) {
            if (value[i] === '{') {
                braceStart = i;
                break;
            }
            if (value[i] === '}') break;
        }

        // 向后查找 }
        for (let i = cursorPos; i < value.length; i++) {
            if (value[i] === '}') {
                braceEnd = i;
                break;
            }
            if (value[i] === '{') break;
        }

        const keyValue = `{${selectedKey}}`;
        if (braceStart !== -1 && braceEnd !== -1) {
            this.textarea.value = value.substring(0, braceStart) + keyValue + value.substring(braceEnd + 1);

            // 触发 input 事件以通知绑定的值发生变化
            const event = new Event('input', { bubbles: true });
            this.textarea.dispatchEvent(event);
        } else {
            this.textarea.value = value.substring(0, cursorPos) + keyValue + value.substring(cursorPos);

            // 设置光标位置到插入内容的末尾
            const newCursorPos = cursorPos + keyValue.length;
            this.textarea.setSelectionRange(newCursorPos, newCursorPos);
            this.textarea.focus();

            // 触发 input 事件以通知绑定的值发生变化
            const event = new Event('input', { bubbles: true });
            this.textarea.dispatchEvent(event);
        }
    }

    private async handleEnterOrTab() {
        const filteredKeys = this.getFilteredKeys(this.state.query);
        if (filteredKeys.length > 0 && this.state.selectedIndex < filteredKeys.length) {
            await this.selectAutocompleteItem(this.state.selectedIndex);
        }
    }

    private closeAutocomplete() {
        this.state.isOpen = false;
        if (this.component) {
            this.mountComponent([]);
        }
    }

    private getCursorPosition() {
        const value = this.textarea.value;
        const cursorPos = this.textarea.selectionStart;
        
        // 找到当前 { 的位置
        let braceStart = -1;
        for (let i = cursorPos - 1; i >= 0; i--) {
            if (value[i] === '{') {
                braceStart = i;
                break;
            }
            if (value[i] === '}') break;
        }
        
        if (braceStart === -1) {
            // 如果找不到开始的 {，使用光标位置
            return this.getPositionAtIndex(cursorPos);
        }
        
        // 将弹出位置固定在 { 符号位置，而不是跟随光标
        return this.getPositionAtIndex(braceStart);
    }

    private getPositionAtIndex(index: number) {
        // 创建一个临时的div来测量文本位置
        const measureDiv = document.createElement('div');
        const rect = this.textarea.getBoundingClientRect();
        const style = window.getComputedStyle(this.textarea);
        
        // 设置div的样式与textarea完全相同
        measureDiv.style.position = 'absolute';
        measureDiv.style.visibility = 'hidden';
        measureDiv.style.pointerEvents = 'none';
        measureDiv.style.left = rect.left + 'px';
        measureDiv.style.top = rect.top + 'px';
        measureDiv.style.width = rect.width + 'px';
        measureDiv.style.height = rect.height + 'px';
        measureDiv.style.font = style.font;
        measureDiv.style.fontSize = style.fontSize;
        measureDiv.style.fontFamily = style.fontFamily;
        measureDiv.style.lineHeight = style.lineHeight;
        measureDiv.style.padding = style.padding;
        measureDiv.style.border = style.border;
        measureDiv.style.whiteSpace = 'pre-wrap';
        measureDiv.style.wordWrap = 'break-word';
        measureDiv.style.overflow = 'hidden';
        
        const textBeforeIndex = this.textarea.value.substring(0, index);
        const textAtIndex = this.textarea.value.charAt(index) || ' ';
        const textAfterIndex = this.textarea.value.substring(index + 1);
        
        // 创建一个span来标记光标位置
        measureDiv.innerHTML = 
            this.escapeHtml(textBeforeIndex) + 
            '<span id="cursor-pos" style="position: relative;">' + 
            this.escapeHtml(textAtIndex) + 
            '</span>' + 
            this.escapeHtml(textAfterIndex);
        
        document.body.appendChild(measureDiv);
        
        const cursorSpan = measureDiv.querySelector('#cursor-pos') as HTMLElement;
        const spanRect = cursorSpan.getBoundingClientRect();
        
        document.body.removeChild(measureDiv);
        
        return {
            top: spanRect.top + window.scrollY + 28,
            left: spanRect.left + window.scrollX
        };
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    private setupEventListeners() {
        this.textarea.addEventListener('keydown', async (e) => {
            const target = e.target as HTMLTextAreaElement;
            const cursorPosition = target.selectionStart;
            const currentValue = target.value;

            // 处理 { 键输入
            if (e.key === '{') {
                e.preventDefault(); // 阻止默认的输入行为

                // 在当前位置插入 {}
                const newValue = currentValue.slice(0, cursorPosition) + '{}' + currentValue.slice(cursorPosition);
                target.value = newValue;

                // 下一帧将光标移动到 { 和 } 之间
                setTimeout(() => {
                    target.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
                    target.focus();
                    
                    // 开始自动补全
                    this.state.isOpen = true;
                    this.state.query = '';
                    this.state.selectedIndex = 0;
                    this.state.position = this.getCursorPosition();
                    this.updateAutocompleteDropdown();
                }, 0);
                return;
            }

            // 处理 Backspace 键
            if (e.key === 'Backspace') {
                // 检查光标是否在 {} 中间
                if (cursorPosition > 0 && cursorPosition < currentValue.length) {
                    const charBefore = currentValue.charAt(cursorPosition - 1);
                    const charAfter = currentValue.charAt(cursorPosition);

                    if (charBefore === '{' && charAfter === '}') {
                        e.preventDefault(); // 阻止默认的删除行为

                        // 删除整对 {}
                        const newValue = currentValue.slice(0, cursorPosition - 1) + currentValue.slice(cursorPosition + 1);
                        target.value = newValue;

                        // 将光标移动到删除位置
                        setTimeout(() => {
                            target.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
                            target.focus();
                            this.closeAutocomplete();
                        }, 0);
                        return;
                    }
                }
            }

            // 只处理功能键，导航键由组件处理
            if (this.state.isOpen) {
                switch (e.key) {
                    case 'Enter':
                    case 'Tab':
                        e.preventDefault();
                        await this.handleEnterOrTab();
                        break;
                    case 'Escape':
                        e.preventDefault();
                        this.closeAutocomplete();
                        break;
                }
            }
        });

        this.textarea.addEventListener('input', (e) => {
            const target = e.target as HTMLTextAreaElement;
            const value = target.value;
            const cursorPos = target.selectionStart;
            
            // 检查是否在 {} 内部输入
            if (this.state.isOpen) {
                let braceStart = -1;
                let braceEnd = -1;
                
                // 向前查找 {
                for (let i = cursorPos - 1; i >= 0; i--) {
                    if (value[i] === '{') {
                        braceStart = i;
                        break;
                    }
                    if (value[i] === '}') break;
                }
                
                // 向后查找 }
                for (let i = cursorPos; i < value.length; i++) {
                    if (value[i] === '}') {
                        braceEnd = i;
                        break;
                    }
                    if (value[i] === '{') break;
                }
                
                if (braceStart !== -1 && braceEnd !== -1) {
                    this.state.query = value.substring(braceStart + 1, cursorPos);
                    this.state.position = this.getCursorPosition();
                    this.updateAutocompleteDropdown();
                } else {
                    this.closeAutocomplete();
                }
            }
        });
        
        this.textarea.addEventListener('blur', () => {
            // 延迟关闭，允许点击下拉列表
            setTimeout(() => this.closeAutocomplete(), 150);
        });
    }

    destroy() {
        if (this.component) {
            unmount(this.component);
            this.component = null;
        }
        if (this.container) {
            document.body.removeChild(this.container);
            this.container = null;
        }
    }
}