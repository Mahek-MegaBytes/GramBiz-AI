import type { Locale } from "../i18n";

export type EvidenceStatus =
  | "verified"
  | "third_party"
  | "estimate"
  | "ai_hypothesis"
  | "requires_verification"
  | "user_provided";

export interface FinancialSummary {
  available_margin_capital: number;
  project_cost: number;
  requested_loan: number;
  eligible_loan: number;
  required_own_contribution: number;
  additional_contribution_required: number;
}

export interface SchemeDetails {
  scheme_name: string;
  annual_interest_rate: number;
  total_tenure_months: number;
  moratorium_months: number;
  repayment_months: number;
}

export interface MoratoriumInfo {
  interest_accrued: number;
  outstanding_after_moratorium: number;
  interest_method: string;
}

export interface RepaymentRow {
  quarter: number;
  opening_balance: number;
  interest: number;
  principal: number;
  installment: number;
  closing_balance: number;
}

export interface RepaymentInfo {
  quarterly_installment: number;
  number_of_installments: number;
  total_repayment: number;
  repayment_interest: number;
  total_interest: number;
  schedule: RepaymentRow[];
}

export interface BusinessCosts {
  monthly_operating_cost: number;
  working_capital_months: number;
  working_capital_required: number;
}

export interface FinancialAnalysis {
  status: string;
  financial_summary: FinancialSummary;
  scheme_details: SchemeDetails;
  moratorium: MoratoriumInfo;
  repayment: RepaymentInfo;
  business_costs: BusinessCosts;
  disclaimer: string;
}

export interface P11EngineScheme {
  scheme_id: string;
  name: string;
  max_project_cost: number;
  max_loan: number;
  annual_interest_rate: number;
  tenure_months: number;
  moratorium_months: number;
  repayment_months: number;
  source_type: string;
  calculated_by_engine: boolean;
}

export interface P11SchemesResponse {
  status: string;
  scope: string;
  note: string;
  modelling_assumptions: string[];
  schemes: P11EngineScheme[];
}

export interface CategorySummary {
  category_id: string;
  category_name: string;
  icon: string;
  research_field_count: number;
  conditional_field_count: number;
}

export interface ConditionalFieldSpec {
  field_id: string;
  type: "select" | "number" | "text" | "boolean";
  options?: string[];
  min?: number;
  max?: number;
}

export interface CategoryConfig {
  category_id: string;
  category_name: string;
  icon: string;
  required_research_fields: string[];
  conditional_fields: ConditionalFieldSpec[];
  verification_tips: string[];
  live_data_connected: boolean;
}

export interface CompetitorItem {
  business_name: string;
  business_type: string;
  location: string;
  distance_km?: number | null;
  rating?: number | null;
  rating_count?: number | null;
  google_maps_uri?: string | null;
  price_information?: string | null;
  source?: string | null;
  evidence_status: EvidenceStatus;
}

export interface SupplierItem {
  supplier_name: string;
  supplied_products: string[];
  location: string;
  contact_information?: string | null;
  source?: string | null;
  evidence_status: EvidenceStatus;
}

export interface MarketPriceItem {
  product_or_service: string;
  price?: number | null;
  unit?: string | null;
  location?: string | null;
  collected_date?: string | null;
  source?: string | null;
  evidence_status: EvidenceStatus;
}

export interface ResearchChecklistItem {
  field_id: string;
  evidence_status: EvidenceStatus;
  observed_value?: string | null;
  note?: string | null;
}

export interface DataSourceItem {
  source_name: string;
  source_url?: string | null;
  collected_date?: string | null;
  geographic_coverage?: string | null;
  reliability?: string | null;
  evidence_status: EvidenceStatus;
}

export interface ResearchData {
  village: string;
  taluka?: string | null;
  district: string;
  state: string;
  population?: number | null;
  market_radius_km: number;
  live_data_connected: boolean;
  research_mode: "verification_checklist" | "user_augmented" | "live_verified";
  notice: string;
  transport_access: string[];
  infrastructure: string[];
  competitors: CompetitorItem[];
  suppliers: SupplierItem[];
  market_prices: MarketPriceItem[];
  checklist: ResearchChecklistItem[];
  verification_tips: string[];
  user_notes?: string | null;
  data_sources: DataSourceItem[];
  last_updated?: string | null;
}

export interface LocalObservationsInput {
  competitors: CompetitorItem[];
  suppliers: SupplierItem[];
  market_prices: MarketPriceItem[];
  notes?: string | null;
}

export interface BusinessProfilePayload {
  entrepreneur_name?: string | null;
  state: string;
  district: string;
  taluka?: string | null;
  village?: string | null;
  location?: string | null;
  locality?: string | null;
  market_radius_km: number;
  business_category: string;
  proposed_business_idea?: string | null;
  available_capital: number;
  expected_project_investment?: number | null;
  monthly_operating_cost: number;
  working_capital_months: number;
  experience: string;
  available_resources: string[];
  category_details: Record<string, string | number>;
  local_observations?: LocalObservationsInput | null;
  language: Locale;
}

export interface AdvisoryAnalyzeResponse {
  status: string;
  message: string;
  business_profile: BusinessProfilePayload;
  category_research: CategoryConfig;
  research_data: ResearchData;
}

export interface AdvisoryFullResponse {
  status: string;
  message: string;
  generated_at: string;
  language: Locale;
  saved_report_id: number | null;
  business_profile: BusinessProfilePayload;
  category_research: CategoryConfig;
  research_data: ResearchData;
  competitor_discovery?: CompetitorDiscoveryResponse | null;
  financial_analysis: FinancialAnalysis;
  assessment_completeness?: Record<string, unknown>;
  business_advice: string;
}

export interface SavedReportSummary {
  id: number;
  title: string;
  category_id: string;
  category_name: string;
  state: string;
  district: string;
  village: string;
  language: string;
  scheme_name?: string | null;
  project_cost?: number | null;
  eligible_loan?: number | null;
  available_capital?: number | null;
  created_at: string;
}

export interface SavedReportDetail extends SavedReportSummary {
  business_profile: BusinessProfilePayload;
  category_research: CategoryConfig;
  research_data: ResearchData;
  financial_analysis: FinancialAnalysis;
  advisory_text?: string | null;
}

export interface FinanceCalculationResponse {
  status: string;
  message: string;
  business_profile: Record<string, unknown>;
  financial_analysis: FinancialAnalysis;
}

export interface DiscoveredCompetitor {
  place_id: string | null;
  name: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  distance_km: number;
  category: string | null;
  primary_type: string | null;
  types: string[];
  rating: number | null;
  rating_count: number | null;
  google_maps_uri: string | null;
  evidence_status: EvidenceStatus;
}

export interface GeocodedCenter {
  query: string;
  resolved_name: string;
  address: string | null;
  latitude: number;
  longitude: number;
  types: string[];
  geocoding_source: string;
}

export interface CompetitorDiscoveryResponse {
  status: "success" | "unavailable" | string;
  source: string;
  source_label: string;
  category_id: string;
  query: string | null;
  evidence_status: EvidenceStatus;
  retrieved_at?: string | null;
  center: GeocodedCenter | null;
  radius_km: number;
  raw_returned_count: number;
  excluded_outside_radius_count: number;
  result_count: number;
  notice: string;
  verification_note: string;
  places: DiscoveredCompetitor[];
}
