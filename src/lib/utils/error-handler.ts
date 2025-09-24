import { toast } from 'svelte-sonner';

export type ErrorSeverity = 'high' | 'medium' | 'low';

export class ErrorHandler {
    private static recentMessages = new Map<string, number>();
    private static readonly DEBOUNCE_TIME = 3000; // 3秒内相同消息不重复显示
    
    // 检查是否应该显示消息（防抖）
    private static shouldShowMessage(message: string): boolean {
        const now = Date.now();
        const lastShown = this.recentMessages.get(message);
        
        if (lastShown && (now - lastShown) < this.DEBOUNCE_TIME) {
            return false;
        }
        
        this.recentMessages.set(message, now);
        
        // 清理过期的消息记录
        for (const [msg, time] of this.recentMessages.entries()) {
            if (now - time > this.DEBOUNCE_TIME) {
                this.recentMessages.delete(msg);
            }
        }
        
        return true;
    }
    
    // 根据错误严重程度处理错误
    static handle(error: unknown, context?: string, severity: ErrorSeverity = 'medium'): void {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const fullMessage = context ? `${context}: ${errorMessage}` : errorMessage;
        const userMessage = this.getUserFriendlyMessage(errorMessage);
        
        // 控制台日志（开发时有用）
        if (severity === 'high') {
            console.error(fullMessage, error);
        } else if (severity === 'medium') {
            console.warn(fullMessage, error);
        } else {
            console.log(fullMessage, error);
        }
        
        // 只有高级和中级错误才显示toast，并且防止重复显示
        if (severity === 'high' && this.shouldShowMessage(userMessage)) {
            toast.error(userMessage);
        } else if (severity === 'medium' && this.shouldShowMessage(userMessage)) {
            toast.warning(userMessage);
        }
        // low级别错误不显示toast，静默处理
    }
    
    // 将技术错误转换为用户友好的消息
    private static getUserFriendlyMessage(error: string): string {
        if (error.includes('fetch')) return '网络请求失败，请检查网络连接';
        if (error.includes('JSON')) return '数据格式错误';
        if (error.includes('file') || error.includes('File')) return '文件操作失败';
        if (error.includes('permission') || error.includes('Permission')) return '权限不足';
        if (error.includes('timeout') || error.includes('Timeout')) return '操作超时，请重试';
        return error.length > 50 ? '操作失败，请重试' : error;
    }
    
    // 成功提示
    static success(message: string, description?: string): void {
        if (!this.shouldShowMessage(message)) return;
        
        if (description) {
            toast.success(message, { description });
        } else {
            toast.success(message);
        }
    }
    
    // 信息提示
    static info(message: string, description?: string): void {
        if (!this.shouldShowMessage(message)) return;
        
        if (description) {
            toast.info(message, { description });
        } else {
            toast.info(message);
        }
    }
    
    // 警告提示
    static warning(message: string, description?: string): void {
        if (!this.shouldShowMessage(message)) return;
        
        if (description) {
            toast.warning(message, { description });
        } else {
            toast.warning(message);
        }
    }
}

// 错误处理装饰器 - 用于包装可能出错的函数
export function withErrorHandling<T extends (...args: any[]) => any>(
    fn: T,
    context?: string,
    severity: ErrorSeverity = 'medium'
): T {
    return ((...args: any[]) => {
        try {
            const result = fn(...args);
            
            // 如果是Promise，处理异步错误
            if (result instanceof Promise) {
                return result.catch((error) => {
                    ErrorHandler.handle(error, context, severity);
                    throw error; // 重新抛出，让调用者决定如何处理
                });
            }
            
            return result;
        } catch (error) {
            ErrorHandler.handle(error, context, severity);
            throw error; // 重新抛出，让调用者决定如何处理
        }
    }) as T;
}