import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface DepartmentCoverage {
  departmentId: string;
  name: string;
  coverage: number;
  articleCount: number;
  suggestedTopics: string[];
}

export interface KnowledgeCoverage {
  overallScore: number;
  departmentCoverage: DepartmentCoverage[];
}

export const useKnowledgeCoverage = () => {
  return useQuery<KnowledgeCoverage>({
    queryKey: ['knowledge-coverage'],
    queryFn: async () => {
      const { data } = await api.get('/knowledge-base/coverage');
      return data;
    },
  });
};

export const useKnowledgeRecommendations = () => {
  return useQuery({
    queryKey: ['knowledge-recommendations'],
    queryFn: async () => {
      const { data } = await api.get('/knowledge-base/recommendations');
      return data;
    },
  });
};
