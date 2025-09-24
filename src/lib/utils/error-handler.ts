import { toast } from 'svelte-sonner';

export interface AppError {
    code: string;
    message: string;
    details?: any;
    severity: 'low' | 'medium' | 'high';
}

export class ErrorHandler {
    static handle(error: unknown, context?: string): void {
        const appError = this.parseError(error, context);
        
        switch (appError.severity) {
            case 'high':
                toast.error(appError.message, {
                    description: appError.details ? String(appError.details) : undefined,
                    duration: 8000,
                });
                console.error(`[${appError.code}] ${appError.message}`, appError.details);
                break;
            case 'medium':
                toast.warning(appError.message, {
                    duration: 5000,
                });
                console.warn(`[${appError.code}] ${appError.message}`, appError.details);
                break;
            case 'low':
                console.log(`[${appError.code}] ${appError.message}`, appError.details);
                break;
        }
    }

    static handleAsync<T>(
        promise: Promise<T>,
        context?: string,
        fallbackValue?: T
    ): Promise<T | undefined> {
        return promise.catch((error) => {
            this.handle(error, context);
            return fallbackValue;
        });
    }

    static parseError(error: unknown, context?: string): AppError {
        if (error instanceof Error) {
            // API错误
            if (error.message.includes('API请求失败')) {
                return {
                    code: 'API_ERROR',
                    message: '网络请求失败，请检查网络连接',
                    details: error.message,
                    severity: 'high'
                };
            }
            
            // 文件操作错误
            if (error.message.includes('文件') || error.message.includes('File')) {
                return {
                    code: 'FILE_ERROR',
                    message: '文件操作失败',
                    details: error.message,
                    severity: 'medium'
                };
            }
            
            // CATIA相关错误
            if (error.message.includes('CATIA') || context?.includes('catia')) {
                return {
                    code: 'CATIA_ERROR',
                    message: 'CATIA操作失败，请检查CATIA配置',
                    details: error.message,
                    severity: 'high'
                };
            }
            
            // 解析错误
            if (error instanceof SyntaxError) {
                return {
                    code: 'PARSE_ERROR',
                    message: '数据解析失败',
                    details: error.message,
                    severity: 'medium'
                };
            }
            
            // 通用错误
            return {
                code: 'GENERIC_ERROR',
                message: error.message || '操作失败',
                details: error.stack,
                severity: 'medium'
            };
        }
        
        // 非Error对象
        return {
            code: 'UNKNOWN_ERROR',
            message: '发生未知错误',
            details: String(error),
            severity: 'medium'
        };
    }

    static success(message: string, description?: string): void {
        toast.success(message, {
            description,
            duration: 3000,
        });
    }

    static info(message: string, description?: string): void {
        toast.info(message, {
            description,
            duration: 4000,
        });
    }
}

// 全局错误处理函数
export function withErrorHandling<T extends (...args: any[]) => any>(
    fn: T,
    context?: string
): T {
    return ((...args: Parameters<T>) => {
        try {
            const result = fn(...args);
            if (result instanceof Promise) {
                return result.catch((error) => {
                    ErrorHandler.handle(error, context);
                    throw error;
                });
            }
            return result;
        } catch (error) {
            ErrorHandler.handle(error, context);
            throw error;
        }
    }) as T;
}