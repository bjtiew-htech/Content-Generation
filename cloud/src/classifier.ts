export const CANONICAL_REGIONS = [
  "英国", "美国", "香港", "澳门", "新加坡", "澳大利亚", "加拿大", "新西兰", "马来西亚",
] as const;

export const VALID_TIERS = new Set(["tier_a_cash_cow", "tier_b_prestige_halo", "tier_c_reach_trust"]);
export const VALID_ARCHETYPES = new Set(["tool_list", "case_teardown", "buyer_truth"]);
export const VALID_PHASES = new Set(["P1_feasibility", "P2_selection", "P3_agency_vet", "P4_execution", "P5_post_decision"]);
export const VALID_AUDIENCES = new Set([
  "m_pragmatic_gpa", "m_kaoyan_rescue", "m_prestige_roi", "u_gaokao_parent", "u_intl_curriculum",
]);

const REGION_KEYWORDS: Array<[string, string[]]> = [
  ["英国", ["英国", "英硕", "英本", "UCAS", "G5", "王爱曼华", "曼大", "爱丁堡", "KCL", "UCL", "LSE", "帝国理工", "剑桥", "牛津", "Clearing"]],
  ["香港", ["香港", "港硕", "港本", "港校", "港前三", "港大", "港中文", "港科", "港城", "港理工", "HKU", "CUHK", "HKUST", "IANG", "港八大"]],
  ["澳大利亚", ["澳大利亚", "澳洲", "澳硕", "澳本", "澳八大", "墨大", "悉尼大学", "UNSW", "莫纳什", "昆士兰", "西澳", "阿德莱德", "485"]],
  ["美国", ["美国", "美研", "美本", "加州", "藤校", "OPT", "H1B", "TAG", "NYU", "UIUC", "Purdue", "USC"]],
  ["加拿大", ["加拿大", "加硕", "加本", "多伦多", "UBC", "麦吉尔", "滑铁卢", "OUAC", "PGWP", "IRCC"]],
  ["新加坡", ["新加坡", "新二", "NUS", "NTU", "SMU", "SUTD", "科廷", "JCU", "MOE"]],
  ["新西兰", ["新西兰", "纽硕", "奥大", "奥克兰", "PSWV"]],
  ["马来西亚", ["马来西亚", "大马", "马来亚", "博特拉", "国大", "理大", "莫纳什大马", "诺丁汉大马"]],
  ["澳门", ["澳门", "澳大", "澳科大", "MACAU"]],
];

export function inferRegionsFromText(text: string): string[] {
  const hay = (text || "").replace(/_/g, " ");
  const found: string[] = [];
  for (const [region, kws] of REGION_KEYWORDS) {
    for (const kw of kws) {
      if (hay.includes(kw)) {
        if (!found.includes(region)) found.push(region);
        break;
      }
    }
  }
  return found;
}

export function findExcludedNicheHits(
  text: string,
  excludedNiches: Record<string, string[]>
): Array<[string, string]> {
  const lower = (text || "").toLowerCase();
  const hits: Array<[string, string]> = [];
  for (const [niche, terms] of Object.entries(excludedNiches || {})) {
    for (const term of terms) {
      if (lower.includes(term.toLowerCase())) {
        hits.push([niche, term]);
      }
    }
  }
  return hits;
}

export function keywordOpportunity15(kw: { monthly_search?: number; est_cpc?: number; competition?: string } | null): number {
  if (!kw) return 5;
  const vol = Number(kw.monthly_search || 0);
  const cpc = Number(kw.est_cpc || 0);
  const comp = kw.competition || "mid";
  const volPts = Math.min(6, Math.log10(Math.max(vol, 10)) * 1.5);
  const cpcPts = Math.min(6, cpc * 0.9);
  const compBonus = comp === "low" ? 3 : comp === "mid" ? 1.5 : 0;
  return Math.round(Math.min(15, volPts + cpcPts + compBonus));
}

export function autoClassifyKeyword(kw: string, trackOverride = "auto"): {
  keyword: string;
  track: string;
  search_phase: string;
  audience_group: string;
  regions: string[];
  commercial_tier: string;
  cluster_id: string;
} {
  const regs = inferRegionsFromText(kw);
  const regions = regs.length ? regs : ["英国"];
  let track = "01";
  if (trackOverride === "01" || trackOverride === "02") {
    track = trackOverride;
  } else if (/高考|高一|高二|高三|预科|国际大一|A-Level|IB|AP|OSSD|UCAS|美本|英本|澳本|港本|家长|本科/i.test(kw)) {
    track = "02";
  }

  let search_phase = "P2_selection";
  if (/中介|机构|合同|退费|半DIY|全包|避坑|套路|靠谱/.test(kw)) search_phase = "P3_agency_vet";
  else if (/文书|PS|网申|截止|推荐信|材料|雅思/.test(kw)) search_phase = "P4_execution";
  else if (/补申|补录|工签|押金|Clearing|早申被拒|ED|485|PGWP|全聚德|调剂/.test(kw)) search_phase = "P5_post_decision";
  else if (/费用|预算|多少钱|值不值|含金量|法案|缩招|赤字|前景/.test(kw)) search_phase = "P1_feasibility";

  let audience_group = "m_pragmatic_gpa";
  if (track === "01") {
    if (/考研|全聚德|调剂|补申/.test(kw)) audience_group = "m_kaoyan_rescue";
    else if (/G5|港前三|新二|前30|前50|考公|落户|ROI|85|90/i.test(kw)) audience_group = "m_prestige_roi";
    else audience_group = "m_pragmatic_gpa";
  } else {
    audience_group = /A-Level|IB|AP|OSSD|国际|UCAS|美本前50|ED/i.test(kw)
      ? "u_intl_curriculum"
      : "u_gaokao_parent";
  }

  let commercial_tier = "tier_a_cash_cow";
  if (search_phase === "P3_agency_vet" || /政策|缩招|赤字|涨价|收紧/.test(kw)) commercial_tier = "tier_c_reach_trust";
  else if (audience_group === "m_prestige_roi" || audience_group === "u_intl_curriculum") commercial_tier = "tier_b_prestige_halo";

  let cluster_id = track === "01" ? "C-M-UK-AUS-CASH" : "C-U-GAOKAO";
  if (track === "01") {
    if (audience_group === "m_kaoyan_rescue") cluster_id = "C-M-KAOYAN";
    else if (regions.some((r) => r === "美国" || r === "加拿大")) cluster_id = "C-M-US-CA";
    else if (regions.some((r) => r === "香港" || r === "新加坡")) cluster_id = "C-M-HK-SG";
    else if (regions.some((r) => r === "马来西亚" || r === "新西兰")) cluster_id = "C-M-MY-NZ";
  } else {
    if (search_phase === "P3_agency_vet" && /合同|套路|OSSD/.test(kw)) cluster_id = "C-U-AGENCY-TRUTH";
    else if (audience_group === "u_intl_curriculum") cluster_id = "C-U-INTL";
    else if (regions.some((r) => r === "香港" || r === "澳门" || r === "新加坡" || r === "马来西亚")) cluster_id = "C-U-HK-MO-SG";
    else if (regions.some((r) => r === "美国" || r === "加拿大")) cluster_id = "C-U-US-CA";
  }

  return { keyword: kw, track, search_phase, audience_group, regions, commercial_tier, cluster_id };
}

export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

export function parseJuguangCsv(csvText: string): Array<{ keyword: string; monthly_search: number; competition: string; est_cpc: number }> {
  const lines = csvText.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const pickIdx = (candidates: string[], fallback = -1) => {
    for (const c of candidates) {
      const idx = headers.findIndex((h) => h === c || h.toLowerCase().includes(c.toLowerCase()));
      if (idx !== -1) return idx;
    }
    return fallback;
  };
  const kwIdx = pickIdx(["关键词", "keyword", "搜索词", "词"], 0);
  const volIdx = pickIdx(["月搜索量", "搜索量", "monthly_search", "检索量", "指数"]);
  const compIdx = pickIdx(["竞争", "competition", "竞争度"]);
  const cpcIdx = pickIdx(["出价", "点击价", "cpc", "est_cpc"]);

  const items: Array<{ keyword: string; monthly_search: number; competition: string; est_cpc: number }> = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const kw = (cols[kwIdx] || "").trim();
    if (!kw) continue;
    const rawVol = volIdx >= 0 ? (cols[volIdx] || "1000").replace(/,/g, "") : "1000";
    const vol = Number.parseInt(rawVol, 10) || 1000;
    const compRaw = compIdx >= 0 ? (cols[compIdx] || "mid").trim().toLowerCase() : "mid";
    const competition = ["低", "low"].includes(compRaw) ? "low" : ["高", "high"].includes(compRaw) ? "high" : "mid";
    const rawCpc = cpcIdx >= 0 ? (cols[cpcIdx] || "3.0").replace(/[^\d.]/g, "") : "3.0";
    const est_cpc = Number.parseFloat(rawCpc) || 3.0;
    items.push({ keyword: kw, monthly_search: vol, competition, est_cpc });
  }
  return items;
}
