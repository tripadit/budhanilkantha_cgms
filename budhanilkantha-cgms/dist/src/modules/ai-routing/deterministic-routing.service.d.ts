export interface ScoringResult {
    primaryDepartment: string;
    primaryScore: number;
    secondaryDepartment: string | null;
    secondaryScore: number;
    margin: number;
    matchedKeywords: string[];
    contextualRuleId: string | null;
    contextualRuleReason: string | null;
}
export declare class DeterministicRoutingService {
    calculateScores(text: string): ScoringResult;
    private applyContextualRules;
    private scoreDepartment;
}
