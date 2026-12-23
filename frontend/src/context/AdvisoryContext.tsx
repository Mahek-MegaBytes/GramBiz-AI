import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AdvisoryFullResponse,
  BusinessProfilePayload,
  CategoryConfig,
  FinancialAnalysis,
  ResearchData,
} from "../types/advisory";

const STORAGE_KEY = "grambiz_active_advisory_v1";

export interface SessionAnalysisSnapshot {
  businessProfile: BusinessProfilePayload | null;
  categoryResearch: CategoryConfig | null;
  researchData: ResearchData | null;
  financialAnalysis: FinancialAnalysis | null;
  advisoryText: string | null;
  advisoryError: string | null;
  generatedAt: string | null;
  savedReportId: number | null;
  calculationsCount: number;
  analysesCount: number;
}

const DEFAULT_STATE: SessionAnalysisSnapshot = {
  businessProfile: null,
  categoryResearch: null,
  researchData: null,
  financialAnalysis: null,
  advisoryText: null,
  advisoryError: null,
  generatedAt: null,
  savedReportId: null,
  calculationsCount: 0,
  analysesCount: 0,
};

function loadInitial(): SessionAnalysisSnapshot {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SessionAnalysisSnapshot>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AdvisoryContextValue extends SessionAnalysisSnapshot {
  setFinancialResult: (
    result: FinancialAnalysis,
    partialProfile?: Partial<BusinessProfilePayload>,
  ) => void;
  setAnalysisBundle: (bundle: {
    businessProfile: BusinessProfilePayload;
    categoryResearch: CategoryConfig;
    researchData: ResearchData;
    financialAnalysis: FinancialAnalysis;
    advisoryText: string | null;
    advisoryError?: string | null;
    generatedAt?: string | null;
    savedReportId?: number | null;
  }) => void;
  loadFromFullResponse: (res: AdvisoryFullResponse) => void;
  setSavedReportId: (id: number | null) => void;
  clearAdvisory: () => void;
  getChatContextSummary: () => Record<string, unknown> | null;
}

const AdvisoryContext = createContext<AdvisoryContextValue | undefined>(undefined);

export function AdvisoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionAnalysisSnapshot>(loadInitial);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Non-fatal if storage quota is full
    }
  }, [state]);

  const setFinancialResult = useCallback(
    (result: FinancialAnalysis, partialProfile?: Partial<BusinessProfilePayload>) => {
      setState((prev) => ({
        ...prev,
        financialAnalysis: result,
        businessProfile: partialProfile
          ? ({
              state: "Gujarat",
              district: "",
              market_radius_km: 5,
              business_category: "dairy",
              available_capital: result.financial_summary.available_margin_capital,
              monthly_operating_cost: result.business_costs.monthly_operating_cost,
              working_capital_months: result.business_costs.working_capital_months,
              experience: "beginner",
              available_resources: [],
              category_details: {},
              language: "en",
              ...prev.businessProfile,
              ...partialProfile,
            } as BusinessProfilePayload)
          : prev.businessProfile,
        calculationsCount: prev.calculationsCount + 1,
      }));
    },
    [],
  );

  const setAnalysisBundle = useCallback(
    (bundle: {
      businessProfile: BusinessProfilePayload;
      categoryResearch: CategoryConfig;
      researchData: ResearchData;
      financialAnalysis: FinancialAnalysis;
      advisoryText: string | null;
      advisoryError?: string | null;
      generatedAt?: string | null;
      savedReportId?: number | null;
    }) => {
      setState((prev) => ({
        ...prev,
        businessProfile: bundle.businessProfile,
        categoryResearch: bundle.categoryResearch,
        researchData: bundle.researchData,
        financialAnalysis: bundle.financialAnalysis,
        advisoryText: bundle.advisoryText,
        advisoryError: bundle.advisoryError ?? null,
        generatedAt: bundle.generatedAt ?? new Date().toISOString(),
        savedReportId: bundle.savedReportId ?? null,
        analysesCount: prev.analysesCount + 1,
        calculationsCount: prev.calculationsCount + 1,
      }));
    },
    [],
  );

  const loadFromFullResponse = useCallback((res: AdvisoryFullResponse) => {
    setState((prev) => ({
      ...prev,
      businessProfile: res.business_profile,
      categoryResearch: res.category_research,
      researchData: res.research_data,
      financialAnalysis: res.financial_analysis,
      advisoryText: res.business_advice,
      advisoryError: null,
      generatedAt: res.generated_at,
      savedReportId: res.saved_report_id,
      analysesCount: prev.analysesCount + 1,
    }));
  }, []);

  const setSavedReportId = useCallback((id: number | null) => {
    setState((prev) => ({ ...prev, savedReportId: id }));
  }, []);

  const clearAdvisory = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const getChatContextSummary = useCallback(() => {
    if (!state.businessProfile && !state.financialAnalysis) return null;
    return {
      business_profile: state.businessProfile
        ? {
            state: state.businessProfile.state,
            district: state.businessProfile.district,
            taluka: state.businessProfile.taluka,
            village: state.businessProfile.village,
            market_radius_km: state.businessProfile.market_radius_km,
            category: state.categoryResearch?.category_name || state.businessProfile.business_category,
            proposed_idea: state.businessProfile.proposed_business_idea,
            experience: state.businessProfile.experience,
            category_details: state.businessProfile.category_details,
          }
        : null,
      financial_analysis: state.financialAnalysis
        ? {
            financial_summary: state.financialAnalysis.financial_summary,
            scheme_details: state.financialAnalysis.scheme_details,
            moratorium: state.financialAnalysis.moratorium,
            repayment_summary: {
              quarterly_installment: state.financialAnalysis.repayment.quarterly_installment,
              number_of_installments: state.financialAnalysis.repayment.number_of_installments,
              total_repayment: state.financialAnalysis.repayment.total_repayment,
              total_interest: state.financialAnalysis.repayment.total_interest,
            },
            business_costs: state.financialAnalysis.business_costs,
          }
        : null,
      live_local_research_connected: state.researchData?.live_data_connected ?? false,
    };
  }, [state]);

  const value = useMemo<AdvisoryContextValue>(
    () => ({
      ...state,
      setFinancialResult,
      setAnalysisBundle,
      loadFromFullResponse,
      setSavedReportId,
      clearAdvisory,
      getChatContextSummary,
    }),
    [
      state,
      setFinancialResult,
      setAnalysisBundle,
      loadFromFullResponse,
      setSavedReportId,
      clearAdvisory,
      getChatContextSummary,
    ],
  );

  return <AdvisoryContext.Provider value={value}>{children}</AdvisoryContext.Provider>;
}

export function useAdvisory() {
  const ctx = useContext(AdvisoryContext);
  if (!ctx) {
    throw new Error("useAdvisory must be used inside AdvisoryProvider");
  }
  return ctx;
}
