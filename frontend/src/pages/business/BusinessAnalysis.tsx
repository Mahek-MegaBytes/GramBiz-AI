import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";

import EvidenceBadge from "../../components/common/EvidenceBadge";
import { useLanguage } from "../../i18n";
import { useAdvisory } from "../../context/AdvisoryContext";
import {
  analyzeBusinessApi,
  calculateProjectFinanceApi,
  discoverCompetitorsApi,
  fetchCategories,
  fetchCategoryDetails,
  generateBusinessAdvisoryApi,
  saveReportApi,
} from "../../services/advisoryApi";
import type {
  BusinessProfilePayload,
  CategoryConfig,
  CategorySummary,
  CompetitorDiscoveryResponse,
  CompetitorItem,
  FinancialAnalysis,
  MarketPriceItem,
  ResearchData,
  SupplierItem,
} from "../../types/advisory";

const RESOURCE_KEYS = [
  "own_land",
  "own_shop",
  "rented_shop",
  "equipment_tools",
  "vehicle",
  "electricity_water",
  "none_yet",
] as const;

const RESOURCE_LABELS: Record<string, Record<(typeof RESOURCE_KEYS)[number], string>> = {
  en: {
    own_land: "Own land",
    own_shop: "Own shop / shed",
    rented_shop: "Rented shop",
    equipment_tools: "Basic tools / equipment",
    vehicle: "Own vehicle",
    electricity_water: "Electricity / water access",
    none_yet: "None yet",
  },
  hi: {
    own_land: "स्वयं की ज़मीन",
    own_shop: "स्वयं की दुकान / शेड",
    rented_shop: "किराये की दुकान",
    equipment_tools: "बुनियादी उपकरण / औज़ार",
    vehicle: "स्वयं का वाहन",
    electricity_water: "बिजली / पानी की सुविधा",
    none_yet: "अभी कोई नहीं",
  },
  gu: {
    own_land: "પોતાની જમીન",
    own_shop: "પોતાની દુકાન / શેડ",
    rented_shop: "ભાડાની દુકાન",
    equipment_tools: "મૂળભૂત સાધનો / ઓજારો",
    vehicle: "પોતાનું વાહન",
    electricity_water: "વીજળી / પાણીની સુવિધા",
    none_yet: "હજુ કંઈ નથી",
  },
};

const CATEGORY_IMAGES: Record<string, string> = {
  dairy: "/images/cat-dairy.jpg",
  clothing: "/images/cat-clothing.jpg",
  grocery: "/images/cat-grocery.jpg",
  food: "/images/cat-food.jpg",
  electronics: "/images/cat-electronics.jpg",
  beauty: "/images/cat-beauty.jpg",
  agriculture: "/images/cat-agriculture.jpg",
  manufacturing: "/images/cat-manufacturing.jpg",
  education: "/images/cat-education.jpg",
  transport: "/images/cat-transport.jpg",
};

export default function BusinessAnalysis() {
  const [searchParams] = useSearchParams();
  const { t, locale, formatINR } = useLanguage();
  const advisory = useAdvisory();

  const initialCategoryFromUrl = searchParams.get("category") || "";

  const [step, setStep] = useState<number>(1);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [categoryConfig, setCategoryConfig] = useState<CategoryConfig | null>(
    advisory.categoryResearch,
  );
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [configLoading, setConfigLoading] = useState(false);

  // Form state
  const [entrepreneurName, setEntrepreneurName] = useState(
    advisory.businessProfile?.entrepreneur_name || "",
  );
  const [state, setState] = useState(advisory.businessProfile?.state || "Gujarat");
  const [district, setDistrict] = useState(advisory.businessProfile?.district || "");
  const [taluka, setTaluka] = useState(advisory.businessProfile?.taluka || "");
  const [village, setVillage] = useState(advisory.businessProfile?.village || "");
  const [locality, setLocality] = useState(advisory.businessProfile?.locality || "");
  const [marketRadiusKm, setMarketRadiusKm] = useState<number>(
    advisory.businessProfile?.market_radius_km || 5,
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategoryFromUrl || advisory.businessProfile?.business_category || "dairy",
  );
  const [proposedIdea, setProposedIdea] = useState(
    advisory.businessProfile?.proposed_business_idea || "",
  );
  const [experience, setExperience] = useState(
    advisory.businessProfile?.experience || "beginner",
  );
  const [resources, setResources] = useState<string[]>(
    advisory.businessProfile?.available_resources || [],
  );
  const [categoryDetails, setCategoryDetails] = useState<Record<string, string | number>>(
    advisory.businessProfile?.category_details || {},
  );
  const [availableCapital, setAvailableCapital] = useState(
    String(advisory.businessProfile?.available_capital || 100000),
  );
  const [expectedInvestment, setExpectedInvestment] = useState(
    advisory.businessProfile?.expected_project_investment
      ? String(advisory.businessProfile.expected_project_investment)
      : "",
  );
  const [monthlyOpex, setMonthlyOpex] = useState(
    String(advisory.businessProfile?.monthly_operating_cost || 0),
  );
  const [workingCapitalMonths, setWorkingCapitalMonths] = useState(
    String(advisory.businessProfile?.working_capital_months || 0),
  );

  // Optional user-provided field observations
  const [competitors, setCompetitors] = useState<CompetitorItem[]>(
    advisory.businessProfile?.local_observations?.competitors || [],
  );
  const [suppliers, setSuppliers] = useState<SupplierItem[]>(
    advisory.businessProfile?.local_observations?.suppliers || [],
  );
  const [marketPrices, setMarketPrices] = useState<MarketPriceItem[]>(
    advisory.businessProfile?.local_observations?.market_prices || [],
  );
  const [obsNotes, setObsNotes] = useState(
    advisory.businessProfile?.local_observations?.notes || "",
  );

  // Draft rows for adding observations
  const [compName, setCompName] = useState("");
  const [supName, setSupName] = useState("");
  const [priceItem, setPriceItem] = useState("");
  const [priceVal, setPriceVal] = useState("");
  const [priceUnit, setPriceUnit] = useState("");

  // Submission & results
  const [submitting, setSubmitting] = useState(false);
  const [retryingAi, setRetryingAi] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Google Places API (New) Competitor Mapping state
  const [placesResult, setPlacesResult] = useState<CompetitorDiscoveryResponse | null>(null);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [activePlacesRadius, setActivePlacesRadius] = useState<number>(
    advisory.businessProfile?.market_radius_km || 5,
  );

  const [resultBundle, setResultBundle] = useState<{
    profile: BusinessProfilePayload;
    categoryResearch: CategoryConfig;
    researchData: ResearchData;
    financialAnalysis: FinancialAnalysis;
    advisoryText: string | null;
    advisoryWarning: string | null;
  } | null>(
    advisory.businessProfile && advisory.categoryResearch && advisory.researchData && advisory.financialAnalysis
      ? {
          profile: advisory.businessProfile,
          categoryResearch: advisory.categoryResearch,
          researchData: advisory.researchData,
          financialAnalysis: advisory.financialAnalysis,
          advisoryText: advisory.advisoryText,
          advisoryWarning: advisory.advisoryError,
        }
      : null,
  );

  // Load 10 categories live from FastAPI
  useEffect(() => {
    let active = true;
    setCategoriesLoading(true);
    fetchCategories()
      .then((list) => {
        if (!active) return;
        setCategories(list);
        if (initialCategoryFromUrl && list.some((c) => c.category_id === initialCategoryFromUrl)) {
          setSelectedCategory(initialCategoryFromUrl);
        }
      })
      .catch(() => {
        if (active) setSubmitError(t.errors.networkError);
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCategoryFromUrl, t.errors.networkError]);

  // Load category-specific conditional questions whenever category changes
  useEffect(() => {
    if (!selectedCategory) return;
    let active = true;
    setConfigLoading(true);
    fetchCategoryDetails(selectedCategory)
      .then((cfg) => {
        if (active) setCategoryConfig(cfg);
      })
      .catch(() => {
        if (active) setCategoryConfig(null);
      })
      .finally(() => {
        if (active) setConfigLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const toggleResource = (key: string) => {
    setResources((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const addCompetitor = () => {
    if (!compName.trim()) return;
    setCompetitors((prev) => [
      ...prev,
      {
        business_name: compName.trim(),
        business_type: t.categories[selectedCategory] || selectedCategory,
        location: `${village || district}`,
        evidence_status: "user_provided",
      },
    ]);
    setCompName("");
  };

  const addSupplier = () => {
    if (!supName.trim()) return;
    setSuppliers((prev) => [
      ...prev,
      {
        supplier_name: supName.trim(),
        supplied_products: [],
        location: `${district}`,
        evidence_status: "user_provided",
      },
    ]);
    setSupName("");
  };

  const addPrice = () => {
    if (!priceItem.trim()) return;
    setMarketPrices((prev) => [
      ...prev,
      {
        product_or_service: priceItem.trim(),
        price: priceVal ? Number(priceVal) : null,
        unit: priceUnit.trim() || null,
        location: `${village || district}`,
        evidence_status: "user_provided",
      },
    ]);
    setPriceItem("");
    setPriceVal("");
    setPriceUnit("");
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!state.trim() || !district.trim() || !village.trim()) {
        return t.errors.requiredField;
      }
    }
    if (targetStep === 4) {
      const cap = Number(availableCapital);
      const opex = Number(monthlyOpex || 0);
      const wc = Math.max(0, Math.floor(Number(workingCapitalMonths || 0)));
      if (!Number.isFinite(cap) || cap <= 0) return t.errors.positiveNumber;
      if (cap > 500000) return t.errors.maxProjectCostExceeded;
      if (wc > 0 && opex <= 0) return t.errors.workingCapitalNeedsCost;
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setSubmitError(err);
      return;
    }
    setSubmitError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const loadCompetitors = async (
    profile: BusinessProfilePayload,
    radiusOverride?: number,
  ) => {
    const radius = radiusOverride ?? profile.market_radius_km ?? 5;
    const targetVillage = (profile.village || profile.location || "").trim();
    if (!targetVillage || !profile.district.trim()) return;

    setActivePlacesRadius(radius);
    setPlacesLoading(true);
    setPlacesError(null);
    try {
      const res = await discoverCompetitorsApi({
        category_id: profile.business_category,
        state: profile.state,
        district: profile.district,
        taluka: profile.taluka,
        village: targetVillage,
        market_radius_km: radius,
      });
      setPlacesResult(res);
    } catch (err) {
      setPlacesResult(null);
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        setPlacesError(typeof detail === "string" ? detail : t.errors.serverError);
      } else {
        setPlacesError(t.errors.networkError);
      }
    } finally {
      setPlacesLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }
    const err1 = validateStep(1);
    const err4 = validateStep(4);
    if (err1 || err4) {
      setSubmitError(err1 || err4);
      return;
    }

    setSubmitError(null);
    setSaveMessage(null);
    setSubmitting(true);

    const payload: BusinessProfilePayload = {
      entrepreneur_name: entrepreneurName.trim() || null,
      state: state.trim(),
      district: district.trim(),
      taluka: taluka.trim() || null,
      village: village.trim(),
      location: village.trim(),
      locality: locality.trim() || null,
      market_radius_km: marketRadiusKm,
      business_category: selectedCategory,
      proposed_business_idea: proposedIdea.trim() || null,
      available_capital: Number(availableCapital),
      expected_project_investment: expectedInvestment ? Number(expectedInvestment) : null,
      monthly_operating_cost: Number(monthlyOpex || 0),
      working_capital_months: Math.max(0, Math.floor(Number(workingCapitalMonths || 0))),
      experience,
      available_resources: resources,
      category_details: categoryDetails,
      local_observations:
        competitors.length || suppliers.length || marketPrices.length || obsNotes.trim()
          ? {
              competitors,
              suppliers,
              market_prices: marketPrices,
              notes: obsNotes.trim() || null,
            }
          : null,
      language: locale,
    };

    try {
      // Try full Gemini + P11 finance + research advisory first
      const fullRes = await generateBusinessAdvisoryApi(payload);
      advisory.loadFromFullResponse(fullRes);
      if (fullRes.competitor_discovery) {
        if (fullRes.competitor_discovery.status === "success") {
          setPlacesResult(fullRes.competitor_discovery);
          setPlacesError(null);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        } else {
          setPlacesResult(null);
          setPlacesError(fullRes.competitor_discovery.notice);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        }
      }
      setResultBundle({
        profile: fullRes.business_profile,
        categoryResearch: fullRes.category_research,
        researchData: fullRes.research_data,
        financialAnalysis: fullRes.financial_analysis,
        advisoryText: fullRes.business_advice,
        advisoryWarning: null,
      });
      if (fullRes.saved_report_id) {
        setSaveMessage(
          locale === "hi"
            ? "रिपोर्ट आपके खाते में सहेजी गई।"
            : locale === "gu"
              ? "રિપોર્ટ તમારા ખાતામાં સાચવાયો."
              : "Report automatically saved to your account.",
        );
      }
      if (fullRes.competitor_discovery) {
        if (fullRes.competitor_discovery.status === "success") {
          setPlacesResult(fullRes.competitor_discovery);
          setPlacesError(null);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        } else {
          setPlacesResult(null);
          setPlacesError(fullRes.competitor_discovery.notice);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        }
      } else {
        void loadCompetitors(fullRes.business_profile, fullRes.business_profile.market_radius_km);
      }
      setStep(5);
    } catch (err) {
      // Graceful fallback: still run deterministic P11 finance + honest research scaffold!
      let warningMsg = t.errors.serverError;
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const detail = err.response?.data?.detail;
        if (status === 400 || status === 404 || status === 422) {
          setSubmitError(typeof detail === "string" ? detail : t.errors.serverError);
          setSubmitting(false);
          return;
        }
        if (typeof detail === "string") {
          warningMsg = detail;
        } else if (err.code === "ECONNABORTED") {
          warningMsg =
            locale === "hi"
              ? "Gemini AI अनुरोध का समय समाप्त हो गया। कृपया पुनः प्रयास करें।"
              : locale === "gu"
                ? "Gemini AI વિનંતીનો સમય સમાપ્ત થયો. કૃપા કરીને ફરી પ્રયાસ કરો."
                : "Gemini AI request timed out. Please retry shortly.";
        }
      }

      try {
        const [analyzeRes, finRes] = await Promise.all([
          analyzeBusinessApi(payload),
          calculateProjectFinanceApi({
            available_capital: payload.available_capital,
            monthly_operating_cost: payload.monthly_operating_cost,
            working_capital_months: payload.working_capital_months,
            state: payload.state,
            district: payload.district,
            location: payload.village || undefined,
            business_category: payload.business_category,
            experience: payload.experience,
          }),
        ]);

        advisory.setAnalysisBundle({
          businessProfile: analyzeRes.business_profile,
          categoryResearch: analyzeRes.category_research,
          researchData: analyzeRes.research_data,
          financialAnalysis: finRes.financial_analysis,
          advisoryText: null,
          advisoryError: warningMsg,
        });

        setResultBundle({
          profile: analyzeRes.business_profile,
          categoryResearch: analyzeRes.category_research,
          researchData: analyzeRes.research_data,
          financialAnalysis: finRes.financial_analysis,
          advisoryText: null,
          advisoryWarning: warningMsg,
        });
        setStep(5);
        void loadCompetitors(analyzeRes.business_profile, analyzeRes.business_profile.market_radius_km);
      } catch (fallbackErr) {
        if (axios.isAxiosError(fallbackErr)) {
          const detail = fallbackErr.response?.data?.detail;
          setSubmitError(typeof detail === "string" ? detail : t.errors.networkError);
        } else {
          setSubmitError(t.errors.networkError);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryAiAdvisory = async () => {
    if (!resultBundle || retryingAi) return;
    setRetryingAi(true);
    try {
      const fullRes = await generateBusinessAdvisoryApi(resultBundle.profile);
      advisory.loadFromFullResponse(fullRes);
      if (fullRes.competitor_discovery) {
        if (fullRes.competitor_discovery.status === "success") {
          setPlacesResult(fullRes.competitor_discovery);
          setPlacesError(null);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        } else {
          setPlacesResult(null);
          setPlacesError(fullRes.competitor_discovery.notice);
          setActivePlacesRadius(fullRes.competitor_discovery.radius_km);
        }
      }
      setResultBundle({
        profile: fullRes.business_profile,
        categoryResearch: fullRes.category_research,
        researchData: fullRes.research_data,
        financialAnalysis: fullRes.financial_analysis,
        advisoryText: fullRes.business_advice,
        advisoryWarning: null,
      });
    } catch (err) {
      let warningMsg = t.errors.serverError;
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        if (typeof detail === "string") {
          warningMsg = detail;
        }
      }
      setResultBundle((prev) => (prev ? { ...prev, advisoryWarning: warningMsg } : prev));
    } finally {
      setRetryingAi(false);
    }
  };

  const handleSaveReport = async () => {
    if (!resultBundle) return;
    const token = sessionStorage.getItem("grambiz_access_token");
    if (!token) {
      setSaveMessage(t.reports.signInToSave);
      return;
    }
    setSaving(true);
    setSaveMessage(null);
    try {
      const saved = await saveReportApi({
        business_profile: resultBundle.profile,
        category_research: resultBundle.categoryResearch,
        research_data: resultBundle.researchData,
        financial_analysis: resultBundle.financialAnalysis,
        advisory_text: resultBundle.advisoryText,
        language: locale,
      });
      advisory.setSavedReportId(saved.id);
      setSaveMessage(
        locale === "hi"
          ? `रिपोर्ट #${saved.id} सहेजी गई!`
          : locale === "gu"
            ? `રિપોર્ટ #${saved.id} સાચવાયો!`
            : `Report #${saved.id} saved to your account!`,
      );
    } catch {
      setSaveMessage(t.errors.serverError);
    } finally {
      setSaving(false);
    }
  };

  const ui = {
    en: {
      radiusLabel: "Market Research Radius (km)",
      expLabel: "Experience Level",
      expOptions: { beginner: "Beginner (0–1 yr)", some: "Some experience (1–3 yrs)", experienced: "Experienced (3+ yrs)" },
      obsTitle: "Optional: Add Real Local Observations You Already Checked",
      obsCompPlaceholder: "Nearby competitor shop name",
      obsSupPlaceholder: "Wholesale supplier name",
      obsPricePlaceholder: "Product / service (e.g. Milk)",
      add: "Add",
      notesPlaceholder: "Any local market observations (road, mandi, demand notes)...",
      feasibilityHeading: "Business Feasibility Analysis",
      sixSectionsHeading: "Six Core Feasibility Areas",
      sections: [
        { key: "reach", title: "1. Market Reach & Distribution Channels", desc: "Target 5–10 km village/block catchment, buyer types, and practical delivery/sales channels." },
        { key: "opportunity", title: "2. Underserved Opportunities", desc: "Potential service or product gaps to validate locally before investing." },
        { key: "swot", title: "3. Budget-Specific SWOT Analysis", desc: "Strengths, weaknesses, opportunities, and threats linked to your actual capital & resources." },
        { key: "threats", title: "4. Local Threats & Risks", desc: "Supply bottlenecks, seasonality, wastage, pricing pressure, and repayment risks." },
        { key: "competitors", title: "5. Competitor Mapping", desc: "Local competition density — populated only from verified/user-provided entries (zero fake counts)." },
        { key: "pricing", title: "6. Product Market Value & Pricing", desc: "Price benchmarks require local market verification against regional purchasing power." },
      ],
      aiReportTitle: "Gemini Structured Business Advisory",
      checklistTitle: "Category-Specific Local Verification Checklist",
      editInputs: "Edit Inputs",
      saveBtn: "Save Report",
      viewReportBtn: "Open 14-Section Report",
      askChatBtn: "Ask AI Follow-up",
    },
    hi: {
      radiusLabel: "बाज़ार अनुसंधान दायरा (किमी)",
      expLabel: "अनुभव स्तर",
      expOptions: { beginner: "नया / शुरुआती (0–1 वर्ष)", some: "कुछ अनुभव (1–3 वर्ष)", experienced: "अनुभवी (3+ वर्ष)" },
      obsTitle: "वैकल्पिक: अपने द्वारा जाँचे गए वास्तविक स्थानीय निरीक्षण जोड़ें",
      obsCompPlaceholder: "पास की प्रतिस्पर्धी दुकान का नाम",
      obsSupPlaceholder: "थोक आपूर्तिकर्ता का नाम",
      obsPricePlaceholder: "वस्तु / सेवा (जैसे दूध)",
      add: "जोड़ें",
      notesPlaceholder: "कोई भी स्थानीय बाज़ार निरीक्षण (सड़क, मंडी, माँग नोट्स)...",
      feasibilityHeading: "व्यवसाय व्यवहार्यता विश्लेषण",
      sixSectionsHeading: "छह मुख्य व्यवहार्यता क्षेत्र",
      sections: [
        { key: "reach", title: "1. बाज़ार पहुँच और वितरण माध्यम", desc: "5–10 किमी गाँव/ब्लॉक क्षेत्र, संभावित ग्राहक और बिक्री माध्यम।" },
        { key: "opportunity", title: "2. अनदेखे अवसर", desc: "निवेश से पहले स्थानीय स्तर पर जाँचने योग्य सेवा या उत्पाद अंतर।" },
        { key: "swot", title: "3. बजट-आधारित SWOT विश्लेषण", desc: "आपकी वास्तविक पूँजी और संसाधनों के आधार पर ताकत, कमजोरियाँ, अवसर और खतरे।" },
        { key: "threats", title: "4. स्थानीय खतरे और जोखिम", desc: "आपूर्ति बाधा, मौसमी बदलाव, बर्बादी, कीमत दबाव और पुनर्भुगतान जोखिम।" },
        { key: "competitors", title: "5. प्रतिस्पर्धी मानचित्रण", desc: "केवल सत्यापित या उपयोगकर्ता प्रदत्त जानकारी (कोई मनगढ़ंत संख्या नहीं)।" },
        { key: "pricing", title: "6. उत्पाद बाज़ार मूल्य और कीमतें", desc: "स्थानीय क्रय शक्ति के आधार पर कीमतों का स्थानीय सत्यापन आवश्यक है।" },
      ],
      aiReportTitle: "Gemini संरचित व्यवसाय सलाह",
      checklistTitle: "श्रेणी-विशेष स्थानीय सत्यापन सूची",
      editInputs: "जानकारी बदलें",
      saveBtn: "रिपोर्ट सहेजें",
      viewReportBtn: "14-खंड रिपोर्ट खोलें",
      askChatBtn: "AI से प्रश्न पूछें",
    },
    gu: {
      radiusLabel: "બજાર સંશોધન વિસ્તાર (કિમી)",
      expLabel: "અનુભવ સ્તર",
      expOptions: { beginner: "નવા / શરૂઆતી (0–1 વર્ષ)", some: "થોડો અનુભવ (1–3 વર્ષ)", experienced: "અનુભવી (3+ વર્ષ)" },
      obsTitle: "વૈકલ્પિક: તમે ચકાસેલા વાસ્તવિક સ્થાનિક અવલોકનો ઉમેરો",
      obsCompPlaceholder: "નજીકની હરીફ દુકાનનું નામ",
      obsSupPlaceholder: "જથ્થાબંધ સપ્લાયરનું નામ",
      obsPricePlaceholder: "વસ્તુ / સેવા (જેમ કે દૂધ)",
      add: "ઉમેરો",
      notesPlaceholder: "કોઈપણ સ્થાનિક બજાર નોંધ (રસ્તો, માર્કેટ યાર્ડ, માંગ)...",
      feasibilityHeading: "વ્યવસાય શક્યતા વિશ્લેષણ",
      sixSectionsHeading: "છ મુખ્ય શક્યતા ક્ષેત્રો",
      sections: [
        { key: "reach", title: "1. બજાર પહોંચ અને વિતરણ માર્ગો", desc: "5–10 કિમી ગામ/તાલુકા વિસ્તાર, ગ્રાહકો અને વેચાણ માર્ગો." },
        { key: "opportunity", title: "2. વણવપરાયેલી તકો", desc: "રોકાણ પહેલાં સ્થાનિક સ્તરે ચકાસવા જેવી સેવા કે ઉત્પાદન તકો." },
        { key: "swot", title: "3. બજેટ-આધારિત SWOT વિશ્લેષણ", desc: "તમારી મૂડી અને સાધનો મુજબ શક્તિ, નબળાઈ, તકો અને જોખમો." },
        { key: "threats", title: "4. સ્થાનિક જોખમો અને પડકારો", desc: "સપ્લાય અડચણ, મોસમી ફેરફાર, બગાડ, ભાવ દબાણ અને હપ્તા જોખમ." },
        { key: "competitors", title: "5. હરીફ મેપિંગ", desc: "ફક્ત ચકાસાયેલ કે વપરાશકર્તાએ આપેલી વિગતો (કોઈ બનાવટી સંખ્યા નહીં)." },
        { key: "pricing", title: "6. ઉત્પાદન બજાર મૂલ્ય અને ભાવ", desc: "સ્થાનિક ખરીદ શક્તિ મુજબ ભાવની સ્થાનિક ચકાસણી જરૂરી છે." },
      ],
      aiReportTitle: "Gemini વ્યવસ્થિત વ્યવસાય સલાહ",
      checklistTitle: "શ્રેણી-વિશેષ સ્થાનિક ચકાસણી સૂચિ",
      editInputs: "માહિતી બદલો",
      saveBtn: "રિપોર્ટ સાચવો",
      viewReportBtn: "14-વિભાગ રિપોર્ટ ખોલો",
      askChatBtn: "AI ને પ્રશ્ન પૂછો",
    },
  }[locale];

  const steps = [
    { num: 1, label: t.onboarding.step1 },
    { num: 2, label: t.onboarding.step2 },
    { num: 3, label: t.onboarding.step3 },
    { num: 4, label: t.onboarding.step4 },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
            {t.pageTitles.businessAnalysis.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 app-text-secondary">
            {t.pageTitles.businessAnalysis.description}
          </p>
        </div>
        {step === 5 && (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="app-button-secondary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            {ui.editInputs}
          </button>
        )}
      </div>

      {/* Stepper */}
      {step <= 4 && (
        <div className="app-surface grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          {steps.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => s.num < step && setStep(s.num)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#285943] text-white"
                    : done
                      ? "bg-[#EAF1EA] text-[#285943] dark:bg-[#213428] dark:text-[#8FAF91]"
                      : "bg-[var(--surface-secondary)] app-text-muted"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                  {done ? <CheckCircle2 size={14} /> : s.num}
                </span>
                <span className="min-w-0 truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Onboarding Form Steps 1–4 */}
      {step <= 4 && (
        <form onSubmit={handleSubmit} className="app-surface p-6 sm:p-8">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.entrepreneurName} <span className="text-xs font-normal app-text-muted">({t.common.optional})</span>
                  <input
                    value={entrepreneurName}
                    onChange={(e) => setEntrepreneurName(e.target.value)}
                    placeholder="e.g. Rameshbhai Patel"
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.state} *
                  <input
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.district} *
                  <input
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Anand"
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.taluka}
                  <input
                    value={taluka}
                    onChange={(e) => setTaluka(e.target.value)}
                    placeholder="e.g. Borsad"
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.village} *
                  <input
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Vasad"
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.locality} <span className="text-xs font-normal app-text-muted">({t.common.optional})</span>
                  <input
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Near bus stand"
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>
              </div>

              <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-5">
                <div className="flex items-center justify-between gap-2 text-sm font-semibold app-text-primary">
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={16} className="text-[#C87952]" />
                    {ui.radiusLabel}
                  </span>
                  <span className="rounded-full bg-[#285943] px-3 py-0.5 text-xs font-bold text-white">
                    {marketRadiusKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={10}
                  step={1}
                  value={marketRadiusKm}
                  onChange={(e) => setMarketRadiusKm(Number(e.target.value))}
                  className="mt-3 w-full accent-[#285943]"
                />
                <div className="mt-1 flex justify-between text-xs app-text-muted">
                  <span>5 km</span>
                  <span>10 km</span>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div>
                <h2 className="text-base font-bold app-text-primary">{t.onboarding.businessCategory}</h2>
                {categoriesLoading ? (
                  <div className="mt-4 flex items-center gap-2 text-sm app-text-secondary">
                    <Loader2 size={17} className="animate-spin" /> {t.common.loading}
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {categories.map((cat) => {
                      const active = selectedCategory === cat.category_id;
                      const img = CATEGORY_IMAGES[cat.category_id];
                      return (
                        <button
                          key={cat.category_id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.category_id);
                            setCategoryDetails({});
                          }}
                          className={`group overflow-hidden rounded-2xl border text-left transition ${
                            active
                              ? "border-[#285943] ring-2 ring-[#285943]/30"
                              : "app-border hover:border-[#8FAF91]"
                          }`}
                        >
                          {img && (
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9E3D5]">
                              <img
                                src={img}
                                alt={t.categories[cat.category_id] || cat.category_name}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            </div>
                          )}
                          <div className="p-3.5">
                            <p className="text-xs font-bold leading-snug app-text-primary sm:text-sm">
                              {t.categories[cat.category_id] || cat.category_name}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <label className="block text-sm font-semibold app-text-primary">
                {t.onboarding.proposedIdea} <span className="text-xs font-normal app-text-muted">({t.common.optional})</span>
                <textarea
                  rows={2}
                  value={proposedIdea}
                  onChange={(e) => setProposedIdea(e.target.value)}
                  placeholder="Leave blank if you want GramBiz AI to compare 3 suitable models."
                  className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </label>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold app-text-primary">
                  {ui.expLabel}
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  >
                    <option value="beginner">{ui.expOptions.beginner}</option>
                    <option value="some">{ui.expOptions.some}</option>
                    <option value="experienced">{ui.expOptions.experienced}</option>
                  </select>
                </label>
              </div>

              {/* Conditional category-specific fields from backend registry */}
              <div className="rounded-2xl border app-border bg-[var(--surface-secondary)]/60 p-5">
                <h2 className="text-sm font-bold app-text-primary">
                  {t.categories[selectedCategory] || selectedCategory} — {t.onboarding.step3}
                </h2>
                {configLoading ? (
                  <div className="mt-3 flex items-center gap-2 text-xs app-text-muted">
                    <Loader2 size={15} className="animate-spin" /> {t.common.loading}
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {categoryConfig?.conditional_fields.map((field) => {
                      const label = t.conditionalFields[field.field_id] || field.field_id;
                      const value = categoryDetails[field.field_id] ?? "";
                      if (field.type === "select" && field.options) {
                        return (
                          <label key={field.field_id} className="text-sm font-medium app-text-primary">
                            {label}
                            <select
                              value={String(value)}
                              onChange={(e) =>
                                setCategoryDetails((prev) => ({ ...prev, [field.field_id]: e.target.value }))
                              }
                              className="app-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                            >
                              <option value="">{t.common.notSure}</option>
                              {field.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {t.conditionalOptions[opt] || opt}
                                </option>
                              ))}
                            </select>
                          </label>
                        );
                      }
                      return (
                        <label key={field.field_id} className="text-sm font-medium app-text-primary">
                          {label}
                          <input
                            type={field.type === "number" ? "number" : "text"}
                            min={field.min}
                            max={field.max}
                            value={String(value)}
                            onChange={(e) =>
                              setCategoryDetails((prev) => ({
                                ...prev,
                                [field.field_id]:
                                  field.type === "number" && e.target.value !== ""
                                    ? Number(e.target.value)
                                    : e.target.value,
                              }))
                            }
                            className="app-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Available resources */}
              <div>
                <p className="text-sm font-semibold app-text-primary">{t.onboarding.resources}</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {RESOURCE_KEYS.map((key) => {
                    const checked = resources.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleResource(key)}
                        className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                          checked
                            ? "border-[#285943] bg-[#285943] text-white"
                            : "app-border bg-[var(--surface)] app-text-secondary hover:border-[#8FAF91]"
                        }`}
                      >
                        {RESOURCE_LABELS[locale]?.[key] || RESOURCE_LABELS.en[key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional User-Provided Field Observations */}
              <div className="rounded-2xl border app-border p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold app-text-primary">{ui.obsTitle}</h3>
                  <EvidenceBadge status="user_provided" />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        value={compName}
                        onChange={(e) => setCompName(e.target.value)}
                        placeholder={ui.obsCompPlaceholder}
                        className="app-input min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
                      />
                      <button type="button" onClick={addCompetitor} className="app-button-secondary shrink-0 rounded-xl px-3 py-2 text-xs font-semibold">
                        <Plus size={14} />
                      </button>
                    </div>
                    {competitors.map((c, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs">
                        <span className="truncate">{c.business_name}</span>
                        <button type="button" onClick={() => setCompetitors((prev) => prev.filter((_, i) => i !== idx))}>
                          <Trash2 size={13} className="text-[#B44D42]" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        value={supName}
                        onChange={(e) => setSupName(e.target.value)}
                        placeholder={ui.obsSupPlaceholder}
                        className="app-input min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
                      />
                      <button type="button" onClick={addSupplier} className="app-button-secondary shrink-0 rounded-xl px-3 py-2 text-xs font-semibold">
                        <Plus size={14} />
                      </button>
                    </div>
                    {suppliers.map((s, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs">
                        <span className="truncate">{s.supplier_name}</span>
                        <button type="button" onClick={() => setSuppliers((prev) => prev.filter((_, i) => i !== idx))}>
                          <Trash2 size={13} className="text-[#B44D42]" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        value={priceItem}
                        onChange={(e) => setPriceItem(e.target.value)}
                        placeholder={ui.obsPricePlaceholder}
                        className="app-input min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={priceVal}
                        onChange={(e) => setPriceVal(e.target.value)}
                        placeholder="₹"
                        className="app-input w-20 rounded-xl px-2 py-2 text-xs"
                      />
                      <input
                        value={priceUnit}
                        onChange={(e) => setPriceUnit(e.target.value)}
                        placeholder="/kg"
                        className="app-input w-16 rounded-xl px-2 py-2 text-xs"
                      />
                      <button type="button" onClick={addPrice} className="app-button-secondary shrink-0 rounded-xl px-3 py-2 text-xs font-semibold">
                        <Plus size={14} />
                      </button>
                    </div>
                    {marketPrices.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs">
                        <span className="truncate">
                          {p.product_or_service} {p.price ? `₹${p.price}` : ""} {p.unit || ""}
                        </span>
                        <button type="button" onClick={() => setMarketPrices((prev) => prev.filter((_, i) => i !== idx))}>
                          <Trash2 size={13} className="text-[#B44D42]" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={obsNotes}
                  onChange={(e) => setObsNotes(e.target.value)}
                  placeholder={ui.notesPlaceholder}
                  className="app-input mt-4 w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.availableCapital} *
                  <input
                    required
                    type="number"
                    min={1}
                    max={500000}
                    step="any"
                    value={availableCapital}
                    onChange={(e) => setAvailableCapital(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.expectedInvestment} <span className="text-xs font-normal app-text-muted">({t.common.optional})</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={expectedInvestment}
                    onChange={(e) => setExpectedInvestment(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.monthlyOperatingCost}
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={monthlyOpex}
                    onChange={(e) => setMonthlyOpex(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>

                <label className="text-sm font-semibold app-text-primary">
                  {t.onboarding.workingCapitalMonths}
                  <input
                    type="number"
                    min={0}
                    max={24}
                    step={1}
                    value={workingCapitalMonths}
                    onChange={(e) => setWorkingCapitalMonths(e.target.value)}
                    className="app-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </label>
              </div>

              <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4 text-xs leading-6 app-text-secondary">
                <p className="font-semibold app-text-primary">
                  {village}, {taluka ? `${taluka}, ` : ""}{district}, {state} · {marketRadiusKm} km · {t.categories[selectedCategory]}
                </p>
                <p className="mt-1">{t.onboarding.workingCapitalNote}</p>
              </div>
            </motion.div>
          )}

          {submitError && (
            <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#C87952]/50 bg-[#F7ECE5] p-4 text-sm text-[#7D4123]">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t app-border pt-6">
            <button
              type="button"
              disabled={step === 1 || submitting}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-40"
            >
              <ArrowLeft size={16} />
              {t.common.back}
            </button>

            {step < 4 ? (
              <button
                key="wizard-next-btn"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleNext();
                }}
                className="app-button-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                {t.common.next}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                key="wizard-submit-btn"
                type="submit"
                disabled={submitting}
                className="app-button-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
                <span>{t.onboarding.generateAnalysis}</span>
              </button>
            )}
          </div>
        </form>
      )}

      {/* Results View (Step 5) */}
      {step === 5 && resultBundle && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Action & Status Bar */}
          <div className="app-surface flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C87952]">
                {resultBundle.profile.village}, {resultBundle.profile.district}, {resultBundle.profile.state} · {resultBundle.profile.market_radius_km} km
              </p>
              <h2 className="mt-1 text-xl font-bold app-text-primary sm:text-2xl">
                {ui.feasibilityHeading}: {t.categories[resultBundle.categoryResearch.category_id] || resultBundle.categoryResearch.category_name}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleSaveReport()}
                disabled={saving}
                className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {ui.saveBtn}
              </button>
              <Link to="/financial-calculator" className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold">
                <Calculator size={14} />
                {t.nav.financialCalculator}
              </Link>
              <Link to="/assistant" className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold">
                <Bot size={14} />
                {ui.askChatBtn}
              </Link>
              <Link to="/reports" className="app-button-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold">
                <FileText size={14} />
                {ui.viewReportBtn}
              </Link>
            </div>
          </div>

          {saveMessage && (
            <div className="rounded-xl border border-[#8FAF91]/50 bg-[#EAF1EA] px-4 py-3 text-sm font-medium text-[#285943] dark:bg-[#213428] dark:text-[#A9C7AB]">
              {saveMessage}
            </div>
          )}

          {/* Honest Live-Data Notice */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#C87952]/40 bg-[#F7ECE5] p-4 text-xs leading-6 text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
            <Info size={18} className="mt-0.5 shrink-0 text-[#C87952]" />
            <div>
              <p className="font-semibold">
                {placesResult?.status === "success"
                  ? locale === "hi"
                    ? "तृतीय-पक्ष प्रतिस्पर्धी डेटा जुड़ा है · स्थानीय सत्यापन अभी आवश्यक"
                    : locale === "gu"
                      ? "તૃતીય-પક્ષ હરીફ ડેટા જોડાયેલ છે · સ્થાનિક ચકાસણી હજુ જરૂરી"
                      : "Third-party competitor listings connected · Field verification still required"
                  : t.evidence.liveDataNotConnected}
              </p>
              <p className="mt-0.5">
                {resultBundle.researchData.notice
                  .replace(/^Live hyper-local market discovery is not connected yet\.?\s*/i, "")
                  .trim() || t.evidence.checkLocallyNote}
              </p>
            </div>
          </div>

          {/* Verified P11 Financial Summary Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: t.finance.projectCost, value: formatINR(resultBundle.financialAnalysis.financial_summary.project_cost) },
              { label: t.finance.eligibleLoan, value: formatINR(resultBundle.financialAnalysis.financial_summary.eligible_loan) },
              { label: t.finance.schemeName, value: resultBundle.financialAnalysis.scheme_details.scheme_name },
              { label: t.finance.quarterlyInstallment, value: formatINR(resultBundle.financialAnalysis.repayment.quarterly_installment) },
            ].map((item) => (
              <div key={item.label} className="app-surface p-5">
                <p className="text-xs font-medium app-text-muted">{item.label}</p>
                <p className="mt-2 text-lg font-bold app-text-primary">{item.value}</p>
                <div className="mt-3"><EvidenceBadge status="verified" /></div>
              </div>
            ))}
          </div>

          {/* 6 Core P11 Feasibility Areas */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold app-text-primary">{ui.sixSectionsHeading}</h3>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {ui.sections.map((sec) => {
                const badge =
                  sec.key === "competitors"
                    ? resultBundle.researchData.competitors.some(
                        (c) => c.evidence_status === "third_party",
                      )
                      ? "third_party"
                      : resultBundle.researchData.competitors.length > 0
                        ? "user_provided"
                        : "requires_verification"
                    : sec.key === "pricing"
                      ? resultBundle.researchData.market_prices.length > 0
                        ? "user_provided"
                        : "requires_verification"
                      : resultBundle.advisoryText
                        ? "ai_hypothesis"
                        : "requires_verification";
                return (
                  <div key={sec.key} className="app-surface flex flex-col justify-between gap-4 p-6">
                    <div>
                      <h4 className="text-sm font-bold app-text-primary">{sec.title}</h4>
                      <p className="mt-2 text-xs leading-6 app-text-secondary">{sec.desc}</p>
                      {sec.key === "competitors" && resultBundle.researchData.competitors.length > 0 && (
                        <ul className="mt-3 space-y-1 text-xs app-text-primary">
                          {resultBundle.researchData.competitors.map((c, i) => (
                            <li key={i}>• {c.business_name} ({c.location})</li>
                          ))}
                        </ul>
                      )}
                      {sec.key === "pricing" && resultBundle.researchData.market_prices.length > 0 && (
                        <ul className="mt-3 space-y-1 text-xs app-text-primary">
                          {resultBundle.researchData.market_prices.map((p, i) => (
                            <li key={i}>• {p.product_or_service}: {p.price ? `₹${p.price}` : "—"} {p.unit || ""}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <EvidenceBadge status={badge} />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Hyper-Local Competitor Mapping (Google Places API — Third-Party Data) */}
          <section className="app-surface p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b app-border pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="flex items-center gap-2 text-lg font-bold app-text-primary">
                    <MapPin size={19} className="text-[#285943] dark:text-[#8FAF91]" />
                    {locale === "hi"
                      ? "स्थानीय प्रतिस्पर्धी मैपिंग"
                      : locale === "gu"
                        ? "સ્થાનિક હરીફ મેપિંગ"
                        : "Competitor Mapping"}
                  </h3>
                  <EvidenceBadge status="third_party" />
                </div>
                <p className="mt-1 text-xs app-text-muted">
                  {locale === "hi"
                    ? "स्रोत: Google Places API (New) · चयनित त्रिज्या के भीतर सटीक दूरी फ़िल्टर"
                    : locale === "gu"
                      ? "સ્રોત: Google Places API (New) · પસંદ કરેલ ત્રિજ્યાની અંદર ચોક્કસ અંતર ફિલ્ટર"
                      : "Source: Google Places API (New) · Exact Haversine distance filter enforced"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[5, 10].map((rKm) => (
                  <button
                    key={rKm}
                    type="button"
                    disabled={placesLoading}
                    onClick={() => void loadCompetitors(resultBundle.profile, rKm)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                      activePlacesRadius === rKm
                        ? "border-[#285943] bg-[#285943] text-white"
                        : "app-border bg-[var(--surface-secondary)] app-text-primary hover:border-[#285943]"
                    }`}
                  >
                    {rKm} km
                  </button>
                ))}
                <button
                  type="button"
                  disabled={placesLoading}
                  onClick={() => void loadCompetitors(resultBundle.profile, activePlacesRadius)}
                  className="app-button-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {placesLoading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  {locale === "hi" ? "ताज़ा करें" : locale === "gu" ? "રિફ્રેશ કરો" : "Refresh"}
                </button>
              </div>
            </div>

            {placesLoading ? (
              <div className="flex items-center justify-center gap-3 py-10 text-sm app-text-secondary">
                <Loader2 size={18} className="animate-spin text-[#285943]" />
                <span>
                  {locale === "hi"
                    ? `${activePlacesRadius} km के भीतर Google Places पर खोज रहे हैं...`
                    : locale === "gu"
                      ? `${activePlacesRadius} km ની અંદર Google Places પર શોધી રહ્યા છીએ...`
                      : `Searching Google Places within ${activePlacesRadius} km...`}
                </span>
              </div>
            ) : placesError ? (
              <div className="rounded-2xl border border-[#C87952]/40 bg-[#F7ECE5] p-4 text-xs leading-6 text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
                <p className="font-semibold">
                  {locale === "hi"
                    ? "प्रतिस्पर्धी खोज उपलब्ध नहीं है।"
                    : locale === "gu"
                      ? "હરીફ શોધ ઉપલબ્ધ નથી."
                      : "Competitor discovery unavailable."}
                </p>
                <p className="mt-0.5">{placesError}</p>
              </div>
            ) : placesResult ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border app-border bg-[var(--surface-secondary)] px-4 py-3 text-xs app-text-secondary">
                  <span>
                    {placesResult.center ? (
                      <>
                        <strong className="app-text-primary">{placesResult.center.resolved_name}</strong>
                        {` (${placesResult.center.latitude.toFixed(4)}, ${placesResult.center.longitude.toFixed(4)}) · `}
                      </>
                    ) : null}
                    {locale === "hi"
                      ? `त्रिज्या: ${placesResult.radius_km} km`
                      : locale === "gu"
                        ? `ત્રિજ્યા: ${placesResult.radius_km} km`
                        : `Radius: ${placesResult.radius_km} km`}
                    {placesResult.retrieved_at && (
                      <>
                        {" · "}
                        {locale === "hi"
                          ? "प्राप्त: "
                          : locale === "gu"
                            ? "મેળવેલ: "
                            : "Retrieved: "}
                        {new Date(placesResult.retrieved_at).toLocaleString("en-IN")}
                      </>
                    )}
                  </span>
                  <span>
                    {placesResult.result_count}{" "}
                    {locale === "hi"
                      ? "त्रिज्या के भीतर"
                      : locale === "gu"
                        ? "ત્રિજ્યાની અંદર"
                        : "within radius"}
                    {placesResult.excluded_outside_radius_count > 0 && (
                      <>
                        {" · "}
                        {placesResult.excluded_outside_radius_count}{" "}
                        {locale === "hi"
                          ? "बाहर होने से हटाए गए"
                          : locale === "gu"
                            ? "બહાર હોવાથી બાદ કરેલ"
                            : "excluded outside radius"}
                      </>
                    )}
                  </span>
                </div>

                {placesResult.places.length === 0 ? (
                  <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-6 text-center text-sm leading-6 app-text-secondary">
                    <p className="font-semibold app-text-primary">{placesResult.notice}</p>
                    <p className="mt-1 text-xs">
                      {locale === "hi"
                        ? "कोई दूर स्थित व्यवसाय चुपचाप शामिल नहीं किया गया है। आप ऊपर 10 km चुनकर जाँच सकते हैं।"
                        : locale === "gu"
                          ? "કોઈ દૂરના વ્યવસાયોને સામેલ કરવામાં આવ્યા નથી. તમે ઉપર 10 km પસંદ કરીને ચકાસી શકો છો."
                          : "No distant businesses outside your selected radius were included. Try checking 10 km above or verify locally."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {placesResult.places.map((place, idx) => (
                      <div
                        key={place.place_id || `${place.name}-${idx}`}
                        className="flex flex-col justify-between gap-3 rounded-2xl border app-border bg-[var(--surface-secondary)] p-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-bold leading-snug app-text-primary">
                              {place.name || t.common.notAvailable}
                            </h4>
                            <span className="shrink-0 rounded-full bg-[#E6EEE7] px-2.5 py-0.5 text-[11px] font-bold text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
                              {place.distance_km.toFixed(2)} km
                            </span>
                          </div>
                          {place.category && (
                            <p className="mt-1 text-xs font-medium text-[#C87952]">{place.category}</p>
                          )}
                          {place.address && (
                            <p className="mt-1.5 text-xs leading-5 app-text-secondary">{place.address}</p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t app-border pt-2.5 text-xs">
                          <div className="flex items-center gap-3">
                            {place.rating !== null ? (
                              <span className="inline-flex items-center gap-1 font-semibold app-text-primary">
                                <Star size={13} className="fill-[#C87952] text-[#C87952]" />
                                {place.rating.toFixed(1)}
                                {place.rating_count !== null && (
                                  <span className="font-normal app-text-muted">
                                    ({place.rating_count})
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="app-text-muted">
                                {locale === "hi"
                                  ? "कोई रेटिंग नहीं"
                                  : locale === "gu"
                                    ? "કોઈ રેટિંગ નથી"
                                    : "No ratings"}
                              </span>
                            )}
                            <EvidenceBadge status="third_party" />
                          </div>

                          {place.google_maps_uri && (
                            <a
                              href={place.google_maps_uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#285943] hover:underline dark:text-[#8FAF91]"
                            >
                              {locale === "hi" ? "मैप" : locale === "gu" ? "નકશો" : "Google Maps"}
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C87952]/35 bg-[#F7ECE5] px-4 py-3 text-xs leading-5 text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
                  <span>{placesResult.verification_note}</span>
                  <EvidenceBadge status="requires_verification" />
                </div>
              </div>
            ) : null}
          </section>

          {/* Gemini Advisory Output (or Honest Warning when GEMINI_API_KEY missing) */}
          <section className="app-surface p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b app-border pb-4">
              <h3 className="flex items-center gap-2 text-lg font-bold app-text-primary">
                <Sparkles size={19} className="text-[#C87952]" />
                {ui.aiReportTitle}
              </h3>
              <EvidenceBadge status={resultBundle.advisoryText ? "ai_hypothesis" : "requires_verification"} />
            </div>

            {resultBundle.advisoryText ? (
              <div className="space-y-4">
                {(resultBundle.profile.monthly_operating_cost <= 0 ||
                  resultBundle.profile.working_capital_months <= 0) && (
                  <div className="rounded-xl border border-[#C87952]/50 bg-[#F7ECE5] px-4 py-3 text-xs leading-6 text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
                    <p className="font-semibold">
                      {locale === "hi"
                        ? "मूल्यांकन स्थिति: अपूर्ण — मासिक परिचालन खर्च या कार्यशील पूँजी अवधि 0 है।"
                        : locale === "gu"
                          ? "મૂલ્યાંકન સ્થિતિ: અપૂર્ણ — માસિક સંચાલન ખર્ચ અથવા કાર્યશીલ મૂડી અવધિ 0 છે."
                          : "Assessment Status: INCOMPLETE — Monthly operating cost or working capital buffer is 0."}
                    </p>
                    <p className="mt-0.5">
                      {locale === "hi"
                        ? "यथार्थवादी खर्च व कार्यशील पूँजी दर्ज किए बिना लाभप्रदता और ऋण पुनर्भुगतान क्षमता का आकलन नहीं किया जा सकता।"
                        : locale === "gu"
                          ? "વાસ્તવિક ખર્ચ અને કાર્યશીલ મૂડી દાખલ કર્યા વિના નફાકારકતા અને લોન પરત ચુકવણી ક્ષમતાનું આકલન કરી શકાતું નથી."
                          : "Profitability, cash flow, and repayment affordability cannot yet be assessed until realistic operating estimates are provided."}
                    </p>
                  </div>
                )}
                <div className="prose prose-sm max-w-none leading-7 app-text-primary dark:prose-invert">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({ children }) => (
                        <div className="my-4 w-full overflow-x-auto rounded-xl border app-border">
                          <table className="m-0 w-full min-w-[520px] border-collapse text-left text-xs">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border-b app-border bg-[var(--surface-secondary)] px-3 py-2 font-semibold app-text-primary">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border-b app-border px-3 py-2 align-top app-text-secondary">
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {resultBundle.advisoryText}
                  </ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C87952]/40 bg-[#F7ECE5] p-5 text-sm leading-6 text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
                <div>
                  <p className="font-semibold">
                    {resultBundle.advisoryWarning &&
                    /not configured|gemini_api_key/i.test(resultBundle.advisoryWarning)
                      ? t.errors.aiNotConfigured
                      : locale === "hi"
                        ? "Gemini AI सलाह अभी उपलब्ध नहीं है।"
                        : locale === "gu"
                          ? "Gemini AI સલાહ હાલમાં ઉપલબ્ધ નથી."
                          : "Gemini AI advisory is temporarily unavailable."}
                  </p>
                  {resultBundle.advisoryWarning && (
                    <p className="mt-1 text-xs opacity-90">{resultBundle.advisoryWarning}</p>
                  )}
                </div>
                {!(
                  resultBundle.advisoryWarning &&
                  /not configured|gemini_api_key/i.test(resultBundle.advisoryWarning)
                ) && (
                  <button
                    type="button"
                    disabled={retryingAi}
                    onClick={() => void handleRetryAiAdvisory()}
                    className="app-button-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {retryingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {locale === "hi"
                      ? "पुनः प्रयास करें"
                      : locale === "gu"
                        ? "ફરી પ્રયાસ કરો"
                        : "Retry AI Advisory"}
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Category-Specific Verification Checklist */}
          <section className="app-surface p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-bold app-text-primary">
                <ClipboardCheck size={19} className="text-[#285943] dark:text-[#8FAF91]" />
                {ui.checklistTitle}
              </h3>
              <EvidenceBadge status="requires_verification" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resultBundle.researchData.checklist.map((item) => (
                <div key={item.field_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border app-border bg-[var(--surface-secondary)] px-4 py-3 text-xs font-medium app-text-primary">
                  <span className="min-w-0 break-words">{t.researchFields[item.field_id] || item.field_id}</span>
                  <EvidenceBadge status={item.evidence_status} />
                </div>
              ))}
            </div>
            {resultBundle.researchData.verification_tips.length > 0 && (
              <ul className="mt-5 space-y-2 text-xs leading-6 app-text-secondary">
                {resultBundle.researchData.verification_tips.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            )}
          </section>
        </motion.div>
      )}
    </div>
  );
}
