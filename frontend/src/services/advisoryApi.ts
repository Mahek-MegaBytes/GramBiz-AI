import api from "./api";
import type { Locale } from "../i18n";
import type {
  AdvisoryAnalyzeResponse,
  AdvisoryFullResponse,
  BusinessProfilePayload,
  CategoryConfig,
  CategorySummary,
  CompetitorDiscoveryResponse,
  FinanceCalculationResponse,
  FinancialAnalysis,
  P11SchemesResponse,
  ResearchData,
  SavedReportDetail,
  SavedReportSummary,
} from "../types/advisory";

export async function fetchP11Schemes(): Promise<P11SchemesResponse> {
  const { data } = await api.get<P11SchemesResponse>("/finance/schemes");
  return data;
}

export async function calculateProjectFinanceApi(payload: {
  available_capital: number;
  monthly_operating_cost: number;
  working_capital_months: number;
  location?: string;
  district?: string;
  state?: string;
  business_category?: string;
  experience?: string;
}): Promise<FinanceCalculationResponse> {
  const { data } = await api.post<FinanceCalculationResponse>("/finance/calculate", payload);
  return data;
}

export async function fetchCategories(): Promise<CategorySummary[]> {
  const { data } = await api.get<{
    status: string;
    total_categories: number;
    categories: CategorySummary[];
  }>("/research/categories");
  return data.categories;
}

export async function fetchCategoryDetails(categoryId: string): Promise<CategoryConfig> {
  const { data } = await api.get<{
    status: string;
    research_configuration: CategoryConfig;
  }>(`/research/category/${encodeURIComponent(categoryId)}`);
  return data.research_configuration;
}

export async function analyzeBusinessApi(
  payload: BusinessProfilePayload,
): Promise<AdvisoryAnalyzeResponse> {
  const { data } = await api.post<AdvisoryAnalyzeResponse>("/business/analyze", payload);
  return data;
}

export async function generateBusinessAdvisoryApi(
  payload: BusinessProfilePayload,
): Promise<AdvisoryFullResponse> {
  const { data } = await api.post<AdvisoryFullResponse>("/business/advisory", payload, {
    timeout: 120000,
  });
  return data;
}

export async function listMyReportsApi(): Promise<SavedReportSummary[]> {
  const { data } = await api.get<SavedReportSummary[]>("/reports/");
  return data;
}

export async function saveReportApi(payload: {
  title?: string;
  business_profile: BusinessProfilePayload;
  category_research: CategoryConfig;
  research_data: ResearchData;
  financial_analysis: FinancialAnalysis;
  advisory_text?: string | null;
  language: Locale;
}): Promise<SavedReportDetail> {
  const { data } = await api.post<SavedReportDetail>("/reports/", payload);
  return data;
}

export async function getReportDetailApi(reportId: number): Promise<SavedReportDetail> {
  const { data } = await api.get<SavedReportDetail>(`/reports/${reportId}`);
  return data;
}

export async function deleteReportApi(reportId: number): Promise<void> {
  await api.delete(`/reports/${reportId}`);
}

export async function sendChatMessageApi(payload: {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  language: Locale;
  business_context?: Record<string, unknown> | null;
}): Promise<{ role: "assistant"; content: string; model: string }> {
  const { data } = await api.post<{ role: "assistant"; content: string; model: string }>(
    "/chat/",
    payload,
    { timeout: 120000 },
  );
  return data;
}

export async function discoverCompetitorsApi(payload: {
  category_id: string;
  state: string;
  district: string;
  taluka?: string | null;
  village: string;
  market_radius_km: number;
  custom_query?: string | null;
}): Promise<CompetitorDiscoveryResponse> {
  const { data } = await api.post<CompetitorDiscoveryResponse>(
    "/research/competitors",
    payload,
    { timeout: 30000 },
  );
  return data;
}
