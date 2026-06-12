export interface PredicateRule {
    id: string;
    matchAll: string[];
    matchAny?: string[];
    exclude?: string[];
    boost: {
        department: string;
        score: number;
    };
    reason: string;
}
export declare const CONTEXTUAL_RULES: PredicateRule[];
