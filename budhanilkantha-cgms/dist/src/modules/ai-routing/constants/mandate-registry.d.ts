export interface WeightedKeyword {
    text: string;
    weight: number;
}
export interface DepartmentMandate {
    code: string;
    keywords: WeightedKeyword[];
    negativeKeywords: string[];
}
export declare const MANDATE_REGISTRY: DepartmentMandate[];
