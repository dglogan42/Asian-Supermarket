import type { CuisineType, VoiceLanguage, VoiceParseResult } from "../types.js";

const LANGUAGE_CODES: Record<VoiceLanguage, string> = {
  mandarin: "zh-CN",
  cantonese: "zh-HK",
  korean: "ko-KR",
  japanese: "ja-JP",
  tagalog: "fil-PH",
  hindi: "hi-IN",
};

export function getSpeechLangCode(language: VoiceLanguage): string {
  return LANGUAGE_CODES[language];
}

const CUISINE_KEYWORDS: Record<CuisineType, string[]> = {
  chinese: [
    "chinese", "china", "dim sum", "noodle", "rice", "bok choy", "duck",
    "中文", "中国", "中超", "华人", "点心", "面条", "米", "叉烧", "烧鸭",
    "華人", "中超", "點心", "麵", "燒鴨", "叉燒",
  ],
  korean: [
    "korean", "korea", "kimchi", "gochujang", "bbq", "soju",
    "韩国", "韓國", "韩超", "韓超",
    "한국", "한식", "김치", "고추장", "마트", "한국어",
  ],
  japanese: [
    "japanese", "japan", "sushi", "ramen", "miso", "nori",
    "日本", "日式", "日超", "和食", "寿司", "ラーメン", "味噌", "スーパー",
  ],
  filipino: [
    "filipino", "philippine", "tagalog", "pancit", "lechon", "calamansi",
    "pilipino", "pinoy", "palengke", "bangus", "kalamansi",
  ],
  indian: [
    "indian", "india", "spice", "curry", "paneer", "dal", "masala", "naan",
    "भारतीय", "मसाला", "दाल", "पनीर", "चावल", "सुपरमार्केट",
  ],
  vietnamese: ["vietnamese", "vietnam", "pho", "banh mi"],
  thai: ["thai", "thailand", "pad thai", "coconut milk"],
  "pan-asian": ["asian", "asian supermarket", "asian market", "grocery"],
};

const INTENT_PATTERNS = {
  add_to_list: [
    /add\s+.+\s+to\s+(my\s+)?(shopping\s+)?list/i,
    /put\s+.+\s+on\s+(my\s+)?list/i,
    /加入.*清单|加入.*列表|加到.*清单/,
    /加入.*清單|加落.*清單/,
    /장바구니.*추가|목록.*추가/,
    /リストに追加|買い物リスト/,
    /idagdag.*listahan/i,
    /सूची.*जोड़/,
  ],
  order: [
    /order|deliver|delivery|buy|purchase/i,
    /订购|下单|送货|配送/,
    /訂購|落單|送貨/,
    /주문|배달/,
    /注文|配達/,
    /order|ipadala/i,
    /ऑर्डर|डिलीवरी/,
  ],
  search_product: [
    /find|search|look for|where.*buy|get me/i,
    /找|买|哪里有|搜索/,
    /搵|買|邊度有|搜尋/,
    /찾|검색|어디/,
    /探す|検索|どこ/,
    /hanapin|hanap/i,
    /खोज|कहाँ/,
  ],
};

export function parseVoiceQuery(
  transcript: string,
  language: VoiceLanguage,
): VoiceParseResult {
  const lower = transcript.toLowerCase().trim();

  let intent: VoiceParseResult["intent"] = "search_store";
  for (const [key, patterns] of Object.entries(INTENT_PATTERNS)) {
    if (patterns.some((p) => p.test(transcript) || p.test(lower))) {
      intent = key as VoiceParseResult["intent"];
      break;
    }
  }

  let cuisine: CuisineType | null = null;
  for (const [type, keywords] of Object.entries(CUISINE_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k.toLowerCase()) || transcript.includes(k))) {
      cuisine = type as CuisineType;
      break;
    }
  }

  let location: string | null = null;
  const locationPatterns = [
    /(?:near|around|in|close to)\s+(.+)/i,
    /(?:附近|在|靠近)(.+)/,
    /(?:附近|喺|喺度)(.+)/,
    /(?:근처|에서)\s*(.+)/,
    /(.+)(?:の近く|で)/,
    /(?:malapit sa|sa)\s+(.+)/i,
    /(?:के पास|में)\s*(.+)/,
  ];
  for (const pattern of locationPatterns) {
    const match = transcript.match(pattern);
    if (match?.[1]) {
      location = match[1].replace(/\s*(please|now)\s*$/i, "").trim();
      break;
    }
  }
  if (/near me|around here|我的位置|我附近|내 근처|現在地|malapit sa akin|मेरे पास/i.test(transcript)) {
    location = "__CURRENT_LOCATION__";
  }

  let product: string | null = null;
  const productPatterns = [
    /(?:find|search|buy|get|order)\s+(.+?)(?:\s+near|\s+in|\s+at|$)/i,
    /(?:找|买|搜索)\s*(.+?)(?:\s+在|$)/,
    /(?:搵|買)\s*(.+?)(?:\s+喺|$)/,
    /(.+?)(?:\s*찾|검색)/,
    /(.+?)(?:を探|を買)/,
    /(?:hanapin|bumili ng)\s+(.+)/i,
    /(.+?)(?:खोज|खरीद)/,
  ];
  for (const pattern of productPatterns) {
    const match = transcript.match(pattern);
    if (match?.[1] && match[1].length > 2) {
      product = match[1].trim();
      break;
    }
  }

  if (intent === "add_to_list" && product) {
    const addMatch = transcript.match(/(?:add|put)\s+(.+?)\s+(?:to|on)/i);
    if (addMatch) product = addMatch[1].trim();
  }

  return {
    transcript,
    language,
    query: transcript,
    cuisine,
    location,
    product,
    intent,
  };
}