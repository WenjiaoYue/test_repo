<script lang="ts">

    interface Props {
        items?: string[];
        selectedIndex?: number;
        query?: string;
        visible?: boolean;
        x?: number;
        y?: number;
        triggerElement?: HTMLElement | null;
        onselect?: (event: CustomEvent<{ item: string; index: number }>) => void;
        onclose?: () => void;
        onIndexChange?: (newIndex: number) => void;
    }

    let {
        items = [],
        selectedIndex = 0,
        query = '',
        visible = false,
        x = 0,
        y = 0,
        triggerElement = null,
        onselect = () => {},
        onclose = () => {},
        onIndexChange = () => {}
    }: Props = $props();

    let containerElement = $state<HTMLElement | null>(null);
    let dropdownElement = $state<HTMLDivElement | null>(null);
    let lastSelectedIndex = $state(-1);
    let isKeyboardNavigation = $state(false);
    let lastKeyTime = $state(0);
    let isThrottling = $state(false);
    let position = $state({ x: 0, y: 0 });

    // 寻找最近的可滚动容器
    function findScrollableContainer(element: HTMLElement): HTMLElement {
        let parent = element.parentElement;
        while (parent) {
            const styles = window.getComputedStyle(parent);
            const overflow = styles.overflow + styles.overflowX + styles.overflowY;
            
            if (overflow.includes('scroll') || overflow.includes('auto')) {
                return parent;
            }
            
            if (parent === document.body) break;
            parent = parent.parentElement;
        }
        return document.body;
    }

    // 计算自适应位置
    $effect(() => {
        if (visible && dropdownElement) {
            // 使用微任务确保DOM已经渲染
            queueMicrotask(() => {
                if (!dropdownElement) return;
                
                const rect = dropdownElement.getBoundingClientRect();
                let boundaryRect = { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
                
                // 如果有触发元素，尝试找到其滚动容器作为边界
                if (triggerElement) {
                    const scrollContainer = findScrollableContainer(triggerElement);
                    if (scrollContainer !== document.body) {
                        boundaryRect = scrollContainer.getBoundingClientRect();
                    }
                }
                
                // 首先使用原始坐标
                let newX = x;
                let newY = y;
                
                // 检查右边界溢出
                if (newX + rect.width > boundaryRect.right) {
                    newX = boundaryRect.right - rect.width - 8; // 8px边距
                }
                
                // 检查左边界溢出
                if (newX < boundaryRect.left + 8) {
                    newX = boundaryRect.left + 8;
                }
                
                // 检查下边界溢出
                if (newY + rect.height > boundaryRect.bottom) {
                    // 如果有触发元素，尝试显示在上方
                    if (triggerElement) {
                        const triggerRect = triggerElement.getBoundingClientRect();
                        const spaceAbove = triggerRect.top - boundaryRect.top;
                        const spaceBelow = boundaryRect.bottom - triggerRect.bottom;
                        
                        // 如果上方空间足够，显示在上方
                        if (spaceAbove >= rect.height + 8) {
                            newY = triggerRect.top - rect.height - 8;
                        } else if (spaceBelow > spaceAbove) {
                            // 否则保持在下方，但调整到不溢出
                            newY = boundaryRect.bottom - rect.height - 8;
                        } else {
                            // 显示在上方，但调整到不溢出
                            newY = boundaryRect.top + 8;
                        }
                    } else {
                        newY = boundaryRect.bottom - rect.height - 8;
                    }
                }
                
                // 检查上边界溢出
                if (newY < boundaryRect.top + 8) {
                    newY = boundaryRect.top + 8;
                }
                
                position = { x: newX, y: newY };
            });
        }
    });

    // 只在必要时滚动，减少跳动
    $effect(() => {
        if (containerElement && selectedIndex >= 0 && selectedIndex !== lastSelectedIndex) {
            // 使用微任务确保DOM更新后再滚动
            queueMicrotask(() => {
                scrollToSelectedItem();
            });
            lastSelectedIndex = selectedIndex;
        }
    });

    function scrollToSelectedItem() {
        const selectedItem = containerElement?.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
        if (selectedItem && containerElement) {
            const itemRect = selectedItem.getBoundingClientRect();
            const containerRect = containerElement.getBoundingClientRect();
            
            // 检查是否需要滚动
            const isAboveView = itemRect.top < containerRect.top;
            const isBelowView = itemRect.bottom > containerRect.bottom;
            
            if (isAboveView || isBelowView) {
                selectedItem.scrollIntoView({
                    behavior: 'auto',
                    block: 'nearest'
                });
            }
        }
    }

    function handleItemClick(item: string, index: number) {
        const event = new CustomEvent('select', { detail: { item, index } });
        onselect(event);
    }

    function handleMouseEnter() {
        isKeyboardNavigation = false;
    }

    function handleKeydown(event: KeyboardEvent) {
        if (!visible) return;

        const now = Date.now();
        const timeSinceLastKey = now - lastKeyTime;
        
        // 节流：如果距离上次按键时间太短，忽略此次按键
        if (isThrottling && timeSinceLastKey < 120) {
            event.preventDefault();
            return;
        }

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                isKeyboardNavigation = true;
                isThrottling = true;
                // 确保索引在有效范围内
                const newDownIndex = Math.min(selectedIndex + 1, items.length - 1);
                if (newDownIndex !== selectedIndex) {
                    selectedIndex = newDownIndex;
                    onIndexChange(newDownIndex);
                }
                lastKeyTime = now;
                // 120ms后取消节流
                setTimeout(() => { isThrottling = false; }, 120);
                break;
            case 'ArrowUp':
                event.preventDefault();
                isKeyboardNavigation = true;
                isThrottling = true;
                // 确保索引在有效范围内
                const newUpIndex = Math.max(selectedIndex - 1, 0);
                if (newUpIndex !== selectedIndex) {
                    selectedIndex = newUpIndex;
                    onIndexChange(newUpIndex);
                }
                lastKeyTime = now;
                setTimeout(() => { isThrottling = false; }, 120);
                break;
            case 'Enter':
            case 'Tab':
                event.preventDefault();
                if (items[selectedIndex]) {
                    const event = new CustomEvent('select', { detail: { item: items[selectedIndex], index: selectedIndex } });
                    onselect(event);
                }
                break;
            case 'Escape':
                event.preventDefault();
                onclose();
                break;
        }
    }

    // 高亮查询文本
    function highlightQuery(text: string, query: string): string {
        if (!query.trim()) return text;
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark class="bg-yellow-300 dark:bg-yellow-200 text-foreground rounded-xs">$1</mark>');
    }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if visible && items.length > 0}
    <div
        bind:this={dropdownElement}
        class="fixed z-50 bg-sidebar border rounded-xs shadow-lg max-h-72 min-w-64 flex flex-col overflow-auto"
        style="left: {position.x}px; top: {position.y}px; pointer-events: auto;"
        role="listbox"
        aria-label="Autocomplete suggestions"
    >
        <!-- Scrollable Content -->
        <div
            bind:this={containerElement}
            class="flex-1 p-1 overflow-auto"
        >
            {#each items as item, index}
                <div
                    data-index={index}
                    class="px-3 py-2 cursor-pointer rounded-xs transition-colors {
                        index === selectedIndex && index >= 0 && index < items.length
                            ? 'bg-bg-highlight'
                            : isKeyboardNavigation
                                ? ''
                                : 'hover:bg-bg-highlight'
                    }"
                    role="option"
                    tabindex={index === selectedIndex ? 0 : -1}
                    aria-selected={index === selectedIndex}
                    onclick={() => handleItemClick(item, index)}
                    onkeydown={(e) => e.key === 'Enter' && handleItemClick(item, index)}
                    onmouseenter={handleMouseEnter}
                >
                    <div class="text-sm">
                        {@html highlightQuery(`${item}`, query)}
                    </div>
                </div>
            {/each}
        </div>

        <!-- Fixed Footer -->
        <div class="px-3 py-1 border-t bg-sidebar shrink-0">
            <div class="text-xs text-primary/70">
                ↑↓ 选择 • Enter 确认 • Esc 取消
            </div>
        </div>
    </div>
{/if}
