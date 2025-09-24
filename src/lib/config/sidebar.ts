import { Database, ListChecks } from "lucide-svelte";

export const sidebarData = {
    menuItems: [
        {
            title: "数据准备",
            icon: Database,
            items: [
                {
                    title: "需求管理",
                    url: "/data-prepare/requirement-manage",
                },
                {
                    title: "工艺数据库",
                    url: "/data-prepare/process-database",
                },
            ],
        },
        {
            title: "工艺性审查",
            icon: ListChecks,
            items: [
                {
                    title: "总装",
                    url: "/review/final-asm",
                },
                {
                    title: "试飞",
                    url: "/review/test-flight",
                },
                {
                    title: "机翼装配",
                    url: "/review/wing-asm",
                },
                {
                    title: "机身装配",
                    url: "/review/body-asm",
                },
                {
                    title: "结构件加工",
                    url: "/review/structural-manufacture",
                },
                {
                    title: "系统件加工",
                    url: "/review/system-component-manufacture",
                },
                {
                    title: "数控加工",
                    url: "/review/cnc-manufacture",
                },
                {
                    title: "精益加工",
                    url: "/review/lean-manufacture",
                },
                {
                    title: "钣金构件",
                    url: "/review/sheet-metal-manufacture",
                },
                {
                    title: "蒙皮成型",
                    url: "/review/skin-forming",
                },
                {
                    title: "复合材料",
                    url: "/review/composite-material",
                },
                {
                    title: "热表处理",
                    url: "/review/heat-treatment",
                },
                {
                    title: "型架夹具",
                    url: "/review/tooling-fixture",
                },
                {
                    title: "模具锻铸",
                    url: "/review/die-forging-cast",
                },
            ],
        },
        {
            title: "顶层工艺设计",
            url: "#",
            icon: Database,
            items: [
                {
                    title: "容差分配优化",
                    url: "/top-level-design/tolerance-allocation-optimize",
                },
            ],
        },
        {
            title: "详细工艺设计",
            url: "#",
            icon: Database,
            items: [
                {
                    title: "模型特征提取",
                    url: "/detailed-design/model-feature-extract/tree",
                },
                {
                    title: "工艺指令生成",
                    url: "/detailed-design/process-instruction-generate",
                },
                {
                    title: "材料定额申报",
                    url: "/detailed-design/material-quota-declare",
                },
            ],
        },
        {
            title: "工艺仿真与优化",
            url: "#",
            icon: Database,
            items: [
                {
                    title: "总装",
                    url: "/simulation-optimization/final-asm",
                },
                {
                    title: "试飞",
                    url: "/simulation-optimization/test-flight",
                },
                {
                    title: "机翼装配",
                    url: "/simulation-optimization/wing-asm",
                },
                {
                    title: "机身装配",
                    url: "/simulation-optimization/body-asm",
                },
                {
                    title: "结构件加工",
                    url: "/simulation-optimization/structural-manufacture",
                },
                {
                    title: "系统件加工",
                    url: "/simulation-optimization/system-component-manufacture",
                },
                {
                    title: "数控加工",
                    url: "/simulation-optimization/cnc-manufacture",
                },
                {
                    title: "精益加工",
                    url: "/simulation-optimization/lean-manufacture",
                },
                {
                    title: "钣金构件",
                    url: "/simulation-optimization/sheet-metal-manufacture",
                },
                {
                    title: "蒙皮成型",
                    url: "/simulation-optimization/skin-forming",
                },
                {
                    title: "复合材料",
                    url: "/simulation-optimization/composite-material",
                },
                {
                    title: "热表处理",
                    url: "/simulation-optimization/heat-treatment",
                },
                {
                    title: "型架夹具",
                    url: "/simulation-optimization/tooling-fixture",
                },
                {
                    title: "模具锻铸",
                    url: "/simulation-optimization/die-forging-cast",
                },
            ]
        },
    ],
};