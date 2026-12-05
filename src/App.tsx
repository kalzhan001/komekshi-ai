import { useState, type FormEvent } from "react";
import {
  Activity, ArrowRight, CalendarDays, Check, Clock3, Heart, MapPin, Menu,
  Pill, Plus, Search, ShieldCheck, Sparkles, Stethoscope, X,
} from "lucide-react";

type Lang = "kk" | "ru";
type Specialty = "dental" | "eye" | "ent" | "skin" | "stomach" | "bone" | "neuro" | "allergy" | "lung" | "general";
type GuideKey = "local" | "headache" | "fever" | "cough" | "dental" | "stomach" | "eye" | "skin" | "ear";
type AdviceKey = Exclude<GuideKey, "local">;
type Analysis = { specialist: string; reason: string; urgent: boolean; steps: string[]; sources: GuideKey[] };
type AnalysisSource = "gemini" | "local" | "fallback";

const copy = {
  kk: {
    nav: ["Басты бет", "AI көмекші", "Қауіпсіздік"], cta: "Көмекті табу",
    eyebrow: "ДЕНСАУЛЫҚҚА ҚАМҚОРЛЫҚ · БІР ОРЫНДА", titleA: "Қажетті көмекті", titleB: "бірге табайық.",
    intro: "Белгілеріңді жаз — Komekshi саған қай маманға жүгінуге болатынын түсіндіреді. Бұл дәрігер кеңесін алмастырмайды.",
    searchLabel: "Қазір не мазалайды?", placeholder: "Мысалы: басым ауырып, дене қызуым көтерілді…",
    analyze: "Белгілерді талдау", analyzing: "Талдап жатырмын…", examples: "Мысалдар",
    samples: ["Басым қысылып ауырады", "Дене қызуым көтерілді", "Басым ауырып, қызуым бар", "Тісім ауырады", "Тамақ ауырып, жөтел бар"],
    note: "Бұл ақпарат диагноз немесе медициналық кеңес емес.",
    identityNote: "Есім мен телефон сұралмайды",
    geminiConsent: "Белгілерімді Google Gemini арқылы талдауға жіберуге келісемін.",
    geminiDisclosure: "Келіссең, белгілерің Google Gemini сервисіне жіберіледі. Есім, телефон не мекенжай енгізбе.",
    googlePrivacy: "Google құпиялылық саясаты",
    geminiUsed: "Google Gemini талдады · бұл диагноз емес",
    localUsed: "Жергілікті бастапқы талдау · мәтін сыртқа жіберілмеді",
    geminiFallback: "Gemini қосылмады · жергілікті бастапқы талдау көрсетілді",
    resultTitle: "Ұсынылатын келесі қадам", specialistLabel: "Қарастыруға болатын маман",
    reasonLabel: "Неге бұл бағыт ұсынылды?", routine: "Жоспарлы кеңес", urgent: "Шұғыл бағалау қажет",
    timeTitle: "Қай уақытта барғың келеді?", times: ["Таңертең", "Түстен кейін", "Кешке"],
    bookingButton: "Қабылдауға жазылу", bookingClose: "Таңдауды жабу",
    dateLabel: "Қай күні?", placeTitle: "Қай жерге барғың келеді?",
    suggestedPlace: "Ұсынылған бағыт", customPlace: "Орынды өзім таңдаймын",
    suggestedHint: "Белгілеріңе қарай ұсынылған мамандық. Жақын клиникаларды көру үшін 2GIS-ті аш.",
    customPlacePlaceholder: "Клиника немесе аудан атауы", selectedDate: "Таңдалған күн",
    openIn2gis: "Клиникаларды 2GIS-тен көру", bookingNotice: "Бұл тек қалаулы күн мен уақыт. Сайт қабылдауды броньдамайды — нақты бос орынды клиникамен раста.",
    medicineTitle: "Дәрі мен дәріхана",
    medicineText: "Белгіге қарап дәрі немесе мөлшер ұсынбаймыз. Дәріні дәрігермен не фармацевтпен ақылдасып таңда; нұсқаулығын сақта. 18-ге толмаған болсаң, сенетін ересекке айт.",
    pharmacy: "2GIS-тен дәріхана іздеу", emergencyTitle: "Шұғыл көмек керек болуы мүмкін",
    emergencyText: "Тыныс алу қиындаса, адам есінен танса не құрысса, ерні көгерсе немесе мойны сірессе, дереу ересекке айт та 103 не 112-ге хабарлас.",
    call103: "103 нөміріне қоңырау шалу", call112: "112 нөміріне қоңырау шалу",
    emptyError: "Алдымен мазалап тұрған белгіні жаз.",
    nextStepsTitle: "Дәрігерге барғанға дейін не істеуге болады",
    sourceTitle: "Ақпарат көздері",
    sourceNames: {
      local: "ҚР денсаулық сақтау басқармасы: ЖРВИ кезіндегі қадамдар",
      headache: "NHS: бас ауруы кезіндегі күтім",
      fever: "NHS: балалар мен жасөспірімдердегі қызу",
      cough: "NHS: жөтел кезіндегі күтім",
      dental: "NHS: тіс ауруы кезіндегі күтім",
      stomach: "NHS: іштің ауыруы",
      eye: "NHS: көздің ауыруы",
      skin: "NHS: балалардағы бөртпе",
      ear: "NHS: құлақтың ауыруы",
    },
    advice: {
      general: ["Демалып, суды аз-аздан іш.", "Белгілер қашан басталғанын және қызуыңды өлшесең нәтижесін жазып қой.", "18-ге толмаған болсаң, сенетін ересекке айт."],
      headache: ["Суды жеткілікті ішіп, тыныш жерде демал.", "Тамақты өткізіп алма; экранға ұзақ қарасаң үзіліс жаса."],
      fever: ["Демалып, сұйықтықты жиі іш; бөлмені желдетіп, үстіңе тым қалың киінбе.", "Температура мен тынысыңды бақыла; жағдайың нашарласа, ересекке айт."],
      cough: ["Демалып, сұйықтық іш.", "Қызуың болса немесе өзіңді нашар сезінсең, үйде қалып, жақындармен арақашықтық сақта."],
      dental: ["Жұмсақ тағам же, ауырған тіс жақпен шайнама; өте тәтті, ыстық не суық тағамнан сақтан.", "Бет не жақ ісінсе, қызу көтерілсе немесе жұтыну қиындаса, ересекке айтып, стоматолог көмегін ізде."],
      stomach: ["Ауырсыну қашан басталғанын, қай жері ауыратынын және басқа белгілерді жазып қой; сенетін ересекке айт."],
      eye: ["Көзіңді уқалама және өз бетіңше ештеңе тамызба. Көруің өзгерсе не ауырсыну күшейсе, ересекке бірден айт."],
      skin: ["Бөртпені қасымауға тырыс; қашан басталып, қай жерге тарағанын жаз. Сенетін ересекке көрсет."],
      ear: ["Құлаққа таяқша не басқа зат салма. Ауырсыну немесе құлақтан сұйықтық ағуы болса, ересекке айт."],
    },
    disclaimer: "Бұл — мәтіндегі сөздерге негізделген бастапқы бағыт қана. Диагнозды медицина маманы қояды.",
    safetyEyebrow: "ҚАУІПСІЗДІК БІРІНШІ ОРЫНДА", safetyTitle: "Сенімді ақпарат. Жауапты қадам.",
    safetyBody: "Komekshi диагноз қоймайды, ем тағайындамайды және бос қабылдау уақытын растамайды. Белгілерің қатты мазаласа немесе күшейсе, ересек адаммен бірге медицина маманына жүгін.",
    cards: [
      ["Белгілерді бағыттау", "Сипаттамаңдағы негізгі сөздер бойынша ықтимал маман бағытын ұсынады."],
      ["Уақытты таңда", "Өзіңе ыңғайлы уақытты белгіле. Бос орын мен жазылуды емхана растайды."],
      ["Дәріханаға жол", "2GIS-тен дәріханаларды ашып, мекенжайды картадан қара."],
    ],
    footer: "Қамқорлық — дұрыс ақпарат пен сенімді маманнан басталады.", disclaimerLink: "Медициналық кеңес емес",
    noMatch: "Сәйкес маман анықталмады. Жалпы практика дәрігерінен немесе емханадан бастаған дұрыс.",
    specialties: {
      dental: ["Стоматолог", "Тіс пен қызыл иектің шағымдарын стоматолог тексергені дұрыс."],
      eye: ["Офтальмолог", "Көзге немесе көру қабілетіне қатысты шағымды көз дәрігері бағалайды."],
      ent: ["ЛОР дәрігері", "Тамақ, құлақ немесе мұрын белгілері ЛОР маманына жүгінуге негіз болуы мүмкін."],
      skin: ["Дерматолог", "Тері бөртпесі мен қышуды дерматологқа көрсетуге болады."],
      stomach: ["Жалпы практика дәрігері", "Асқазан немесе іш белгілерін алдымен жалпы практика дәрігері бағалай алады."],
      bone: ["Травматолог-ортопед", "Сүйек, буын немесе арқа шағымын ортопед бағалай алады."],
      neuro: ["Жалпы практика дәрігері / невролог", "Бас ауруын дәрігер бағалап, қажет болса неврологқа бағыттайды."],
      allergy: ["Аллерголог", "Аллергияға ұқсас белгілерді аллергологпен талқылауға болады."],
      lung: ["Жалпы практика дәрігері", "Жөтел мен тыныс жолы белгілерін дәрігер бағалауы керек."],
      general: ["Жалпы практика дәрігері", "Белгілердің себебін анықтау үшін жалпы практика дәрігеріне жүгінуге болады."],
    },
  },
  ru: {
    nav: ["Главная", "AI-помощник", "Безопасность"], cta: "Найти помощь",
    eyebrow: "ЗАБОТА О ЗДОРОВЬЕ · В ОДНОМ МЕСТЕ", titleA: "Давайте найдём", titleB: "нужную помощь.",
    intro: "Опиши симптомы — Komekshi подскажет, к какому специалисту можно обратиться. Это не заменяет консультацию врача.",
    searchLabel: "Что тебя беспокоит?", placeholder: "Например: болит голова и поднялась температура…",
    analyze: "Разобрать симптомы", analyzing: "Анализирую…", examples: "Примеры",
    samples: ["Сдавливает голову", "Поднялась температура", "Болит голова и есть температура", "Болит зуб", "Болит горло и есть кашель"],
    note: "Эта информация не является диагнозом или медицинской консультацией.",
    identityNote: "Имя и телефон не нужны",
    geminiConsent: "Согласен/согласна отправить симптомы в Google Gemini для анализа.",
    geminiDisclosure: "Если согласишься, симптомы будут отправлены в Google Gemini. Не указывай имя, телефон или адрес.",
    googlePrivacy: "Политика конфиденциальности Google",
    geminiUsed: "Анализ Google Gemini · это не диагноз",
    localUsed: "Локальная предварительная оценка · текст не отправлялся",
    geminiFallback: "Gemini недоступен · показан локальный предварительный анализ",
    resultTitle: "Возможный следующий шаг", specialistLabel: "К кому можно обратиться",
    reasonLabel: "Почему это предложено?", routine: "Плановая консультация", urgent: "Нужна срочная оценка",
    timeTitle: "В какое время удобно?", times: ["Утром", "Днём", "Вечером"],
    bookingButton: "Записаться на приём", bookingClose: "Закрыть выбор",
    dateLabel: "На какой день?", placeTitle: "Куда хочешь обратиться?",
    suggestedPlace: "Предложенное направление", customPlace: "Выбрать место самому",
    suggestedHint: "Специализация предложена по симптомам. Открой 2GIS, чтобы посмотреть ближайшие клиники.",
    customPlacePlaceholder: "Название клиники или района", selectedDate: "Выбранная дата",
    openIn2gis: "Посмотреть клиники в 2GIS", bookingNotice: "Это только желаемые дата и время. Сайт не оформляет запись — подтверди свободное место в клинике.",
    medicineTitle: "Лекарства и аптека",
    medicineText: "Мы не подбираем лекарства и дозировки по симптомам. Выбирай лекарства вместе с врачом или фармацевтом и следуй инструкции. Если тебе нет 18 лет, обратись к взрослому, которому доверяешь.",
    pharmacy: "Найти аптеку в 2GIS", emergencyTitle: "Может понадобиться срочная помощь",
    emergencyText: "Если трудно дышать, человек потерял сознание или начались судороги, посинели губы либо скована шея — сразу скажи взрослому и позвони 103 или 112.",
    call103: "Позвонить 103", call112: "Позвонить 112",
    emptyError: "Сначала опиши, что тебя беспокоит.",
    nextStepsTitle: "Что можно сделать до визита к врачу",
    sourceTitle: "Источники информации",
    sourceNames: {
      local: "gov.kz: что делать при ОРВИ",
      headache: "NHS: помощь при головной боли",
      fever: "NHS: температура у детей и подростков",
      cough: "NHS: помощь при кашле",
      dental: "NHS: помощь при зубной боли",
      stomach: "NHS: боль в животе",
      eye: "NHS: боль в глазу",
      skin: "NHS: сыпь у детей",
      ear: "NHS: боль в ухе",
    },
    advice: {
      general: ["Отдохни и пей воду небольшими порциями.", "Запиши, когда начались симптомы и какая температура, если ты её измерил(а).", "Если тебе нет 18 лет, расскажи взрослому, которому доверяешь."],
      headache: ["Пей достаточно воды и отдохни в спокойном месте.", "Не пропускай еду; делай перерывы, если долго смотришь в экран."],
      fever: ["Отдыхай и чаще пей жидкость; проветри комнату и не укутывайся слишком тепло.", "Следи за температурой и дыханием; если становится хуже, скажи взрослому."],
      cough: ["Отдыхай и пей достаточно жидкости.", "Если есть температура или ты плохо себя чувствуешь, останься дома и ограничь близкие контакты."],
      dental: ["Ешь мягкую пищу и не жуй больной стороной; избегай очень сладкой, горячей и холодной еды.", "Если опухли лицо или челюсть, поднялась температура или трудно глотать, скажи взрослому и ищи стоматологическую помощь."],
      stomach: ["Запиши, когда началась боль, где именно болит и какие есть другие симптомы; расскажи взрослому, которому доверяешь."],
      eye: ["Не три глаз и не закапывай ничего самостоятельно. Если изменилось зрение или боль усиливается, сразу скажи взрослому."],
      skin: ["Постарайся не расчёсывать сыпь; запиши, когда она появилась и где распространяется. Покажи её взрослому, которому доверяешь."],
      ear: ["Не вставляй в ухо ватные палочки или другие предметы. Если болит или из уха выделяется жидкость, скажи взрослому."],
    },
    disclaimer: "Это только предварительная подсказка по словам в тексте. Диагноз ставит медицинский специалист.",
    safetyEyebrow: "БЕЗОПАСНОСТЬ — ПРЕЖДЕ ВСЕГО", safetyTitle: "Понятная информация. Ответственный шаг.",
    safetyBody: "Komekshi не ставит диагноз, не назначает лечение и не подтверждает свободное время приёма. Если симптомы сильно беспокоят или усиливаются, обратись к медицинскому специалисту вместе со взрослым.",
    cards: [
      ["Подсказка по симптомам", "Предлагает возможное направление врача по ключевым словам в описании."],
      ["Выбери время", "Отметь удобное время. Свободные места и запись подтверждает клиника."],
      ["Аптеки на карте", "Открой поиск аптек в 2GIS и проверь адреса на карте."],
    ],
    footer: "Забота начинается с понятной информации и помощи специалиста.", disclaimerLink: "Не медицинская консультация",
    noMatch: "Не удалось определить направление. Можно начать с врача общей практики или поликлиники.",
    specialties: {
      dental: ["Стоматолог", "Жалобы на зубы и дёсны лучше оценить у стоматолога."],
      eye: ["Офтальмолог", "Жалобы на глаза или зрение может оценить офтальмолог."],
      ent: ["ЛОР-врач", "При симптомах в горле, ухе или носу можно обратиться к ЛОР-врачу."],
      skin: ["Дерматолог", "Кожную сыпь и зуд можно обсудить с дерматологом."],
      stomach: ["Врач общей практики", "Сначала симптомы со стороны живота или желудка может оценить врач общей практики."],
      bone: ["Травматолог-ортопед", "Боль в суставах, костях или спине может оценить ортопед."],
      neuro: ["Врач общей практики / невролог", "Головную боль оценит врач и при необходимости направит к неврологу."],
      allergy: ["Аллерголог", "Симптомы, похожие на аллергию, можно обсудить с аллергологом."],
      lung: ["Врач общей практики", "Кашель и симптомы дыхательных путей должен оценить врач."],
      general: ["Врач общей практики", "Чтобы разобраться в причинах симптомов, можно обратиться к врачу общей практики."],
    },
  },
} as const;

type Copy = (typeof copy)[Lang];
const geminiEnabled = import.meta.env.VITE_ENABLE_GEMINI === "true";
const keywords: Record<Specialty, string[]> = {
  dental: ["тіс", "зуб", "десн", "стомат"],
  eye: ["көз", "глаз", "зрение", "көру"],
  ent: ["тамақ", "горло", "құлақ", "ухо", "мұрын", "нос", "ангин"],
  skin: ["бөртпе", "сыпь", "тері", "кожа", "қыш", "зуд"],
  stomach: ["ішім", "іш", "живот", "асқазан", "желуд", "тошнот", "жүрегім айни"],
  bone: ["арқа", "белім", "спина", "сустав", "буын", "тізе", "колено"],
  neuro: ["басым", "бас ауру", "бас қыс", "бас кыс", "голов", "сдавливает голову", "давит в голове", "мигрень", "басым айнал"],
  allergy: ["аллерг", "түшкір", "чих", "қышын"],
  lung: ["жөтел", "кашел", "тыныс", "дыш", "өкпе", "легк"],
  general: [],
};
const feverTerms = ["қызу", "кызу", "температур", "лихорад", "жар"];
const redFlags = ["дем ала алмай", "тыныс ала алмай", "дем алу қиында", "тыныс алу қиында", "задыха", "трудно дышать", "дышать трудно", "затрудненное дыхание", "затруднённое дыхание", "не могу дышать", "есінен тан", "потерял сознание", "потеряла сознание", "құрыс", "судорог", "ерін көгер", "посинели губы", "көк ерін", "не могу разбудить", "трудно разбудить", "оята алмай", "қатты ұйқышыл", "спутанн", "мойын қат", "мойын сірес", "мойным сірес", "желке қат", "скованность шеи", "шея скована", "светобоязн", "свет мешает", "больно смотреть на свет", "қатты қан кет", "сильное кровотечение", "кеуде қатты ауыр", "сильная боль в груди"];
const healthLinks: Record<GuideKey, string> = {
  local: "https://www.gov.kz/org/almaty-densaulyk/press/news/details/1334118?lang=ru",
  headache: "https://www.nhs.uk/symptoms/headaches/",
  fever: "https://www.nhs.uk/symptoms/fever-in-children/",
  cough: "https://www.nhs.uk/symptoms/cough/",
  dental: "https://www.nhs.uk/symptoms/toothache/",
  stomach: "https://www.nhs.uk/symptoms/stomach-ache/",
  eye: "https://www.nhs.uk/symptoms/eye-pain/",
  skin: "https://www.nhs.uk/symptoms/rashes-babies-and-children/",
  ear: "https://www.nhs.uk/symptoms/earache/",
};
const approvedGuidanceKeys: AdviceKey[] = ["headache", "fever", "cough", "dental", "stomach", "eye", "skin", "ear"];
function analyze(text: string, lang: Lang): Analysis {
  const normalized = text.toLocaleLowerCase().replaceAll("ё", "е");
  const urgent = redFlags.some((term) => normalized.includes(term));
  const hasFever = feverTerms.some((term) => normalized.includes(term));
  const ranked = (Object.keys(keywords) as Specialty[]).map((key) => [key, keywords[key].filter((word) => normalized.includes(word)).length] as const).sort((a, b) => b[1] - a[1]);
  const match = !hasFever && ranked[0][1] ? ranked[0][0] : "general";
  const details = copy[lang].specialties[match];
  const matched = ranked.filter(([, score]) => score > 0).map(([key]) => key);
  const tips = copy[lang].advice;
  const hasEarache = ["құлақ", "ухо", "earache", "ear pain"].some((term) => normalized.includes(term));
  const hasSpecificGuide = hasFever || matched.length > 0;
  const steps: string[] = hasSpecificGuide ? [...tips.general.slice(1)] : [...tips.general];
  const sources: GuideKey[] = ["local"];
  if (matched.includes("neuro")) { steps.push(...(hasFever ? tips.headache.slice(1) : tips.headache)); sources.push("headache"); }
  if (hasFever) { steps.push(...tips.fever); sources.push("fever"); }
  if (matched.includes("lung")) { steps.push(...tips.cough); sources.push("cough"); }
  if (matched.includes("dental")) { steps.push(...tips.dental); sources.push("dental"); }
  if (matched.includes("stomach")) { steps.push(...tips.stomach); sources.push("stomach"); }
  if (matched.includes("eye")) { steps.push(...tips.eye); sources.push("eye"); }
  if (matched.includes("skin")) { steps.push(...tips.skin); sources.push("skin"); }
  if (hasEarache) { steps.push(...tips.ear); sources.push("ear"); }
  return { specialist: details[0], reason: details[1], urgent, steps: [...new Set(steps)], sources: [...new Set(sources)] };
}
function mergeGeminiResult(text: string, lang: Lang, payload: unknown): Analysis {
  const base = analyze(text, lang);
  if (!payload || typeof payload !== "object") throw new Error("Invalid AI response");
  const result = payload as { specialty?: unknown; reason?: unknown; guidanceKeys?: unknown };
  const choices = Object.keys(copy[lang].specialties) as Specialty[];
  const specialty = typeof result.specialty === "string" && choices.includes(result.specialty as Specialty)
    ? result.specialty as Specialty
    : "general";
  const reason = typeof result.reason === "string" ? result.reason.trim().slice(0, 220) : "";
  if (!reason) throw new Error("Missing AI explanation");
  const selectedGuidance = Array.isArray(result.guidanceKeys)
    ? result.guidanceKeys.filter((key): key is AdviceKey => typeof key === "string" && approvedGuidanceKeys.includes(key as AdviceKey)).slice(0, 4)
    : [];
  const sources = [...new Set([...base.sources, ...selectedGuidance])];
  const extraSteps = selectedGuidance.flatMap((key) => copy[lang].advice[key]);
  return {
    ...base,
    specialist: copy[lang].specialties[specialty][0],
    reason,
    steps: [...new Set([...base.steps, ...extraSteps])],
    sources,
  };
}
function mapSearch(query: string) {
  return "https://2gis.kz/kyzylorda/search/" + encodeURIComponent(query);
}
function publicAsset(name: string) {
  return `${import.meta.env.BASE_URL}${name}`;
}

export default function App() {
  const [lang, setLang] = useState<Lang>("kk");
  const [symptoms, setSymptoms] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analysisSource, setAnalysisSource] = useState<AnalysisSource>("local");
  const [geminiConsent, setGeminiConsent] = useState(false);
  const [error, setError] = useState("");
  const [time, setTime] = useState(1);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  });
  const [placeMode, setPlaceMode] = useState<"suggested" | "custom">("suggested");
  const [customPlace, setCustomPlace] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const t: Copy = copy[lang];

  async function runAnalysis(value = symptoms, requestedLang: Lang = lang) {
    const trimmed = value.trim();
    if (trimmed.length < 2) { setError(copy[requestedLang].emptyError); setAnalysis(null); return; }
    setError(""); setPending(true);
    let nextAnalysis = analyze(trimmed, requestedLang);
    let source: AnalysisSource = "local";
    if (geminiEnabled && geminiConsent) {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}api/analyze`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symptoms: trimmed, lang: requestedLang }),
        });
        if (!response.ok) throw new Error("Gemini endpoint unavailable");
        nextAnalysis = mergeGeminiResult(trimmed, requestedLang, await response.json());
        source = "gemini";
      } catch {
        source = "fallback";
      }
    }
    setAnalysis(nextAnalysis); setAnalysisSource(source); setPending(false);
    window.setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); runAnalysis(); }
  function selectExample(value: string) { setSymptoms(value); runAnalysis(value); }
  function navTo(id: string) { setMobileOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }
  function changeLang(next: Lang) {
    setLang(next);
    if (analysis) void runAnalysis(symptoms, next);
    if (error) setError(copy[next].emptyError);
  }
  const doctorQuery = (analysis?.specialist || (lang === "kk" ? "дәрігер" : "врач")) + " Қызылорда";
  const today = new Date();
  const todayIso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const customLocation = customPlace.trim();
  const locationQuery = placeMode === "suggested"
    ? doctorQuery
    : customLocation + (/қызылорда|кызылорда/i.test(customLocation) ? "" : " Қызылорда");
  const canOpenLocation = placeMode === "suggested" || customLocation.length > 0;
  const dateParts = appointmentDate.split("-");
  const monthIndex = Number(dateParts[1]) - 1;
  const monthNames = lang === "kk"
    ? ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"]
    : ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const appointmentDateLabel = appointmentDate
    ? `${Number(dateParts[2])} ${monthNames[monthIndex]} ${dateParts[0]}${lang === "kk" ? " ж." : " г."}`
    : "";

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); navTo("home"); }} aria-label={lang === "kk" ? "Komekshi — басты бет" : "Komekshi — главная"}>
        <span className="brand-mark"><img src={publicAsset("komekshi-logo.jpg")} alt="" /></span><span className="brand-name">komekshi<span>AI</span></span>
      </a>
      <nav className={mobileOpen ? "main-nav is-open" : "main-nav"} aria-label={lang === "kk" ? "Негізгі мәзір" : "Главное меню"}>
        <button onClick={() => navTo("home")}>{t.nav[0]}</button><button onClick={() => navTo("assistant")}>{t.nav[1]}</button><button onClick={() => navTo("safety")}>{t.nav[2]}</button>
      </nav>
      <div className="top-actions">
        <div className="language-toggle" aria-label={lang === "kk" ? "Тілді таңдау" : "Выбор языка"}><button className={lang === "kk" ? "active" : ""} onClick={() => changeLang("kk")} aria-pressed={lang === "kk"}>KZ</button><span /><button className={lang === "ru" ? "active" : ""} onClick={() => changeLang("ru")} aria-pressed={lang === "ru"}>RU</button></div>
        <button className="header-cta" onClick={() => navTo("assistant")}>{t.cta}<ArrowRight size={15} /></button>
        <button className="mobile-menu" aria-label={mobileOpen ? (lang === "kk" ? "Мәзірді жабу" : "Закрыть меню") : (lang === "kk" ? "Мәзірді ашу" : "Открыть меню")} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </header>

    <main>
      <section className="hero" id="home"><div className="hero-overlay" />
        <div className="hero-content"><div className="eyebrow"><span className="live-dot" />{t.eyebrow}</div>
          <h1>{t.titleA}<br /><span>{t.titleB}</span></h1><p className="hero-intro">{t.intro}</p>
          <div className="hero-buttons"><button className="primary-button" onClick={() => navTo("assistant")}>{t.cta}<ArrowRight size={17} /></button><button className="text-button" onClick={() => navTo("safety")}>{t.nav[2]}<ArrowRight size={16} /></button></div>
          <div className="hero-proof"><span className="proof-icon"><ShieldCheck size={18} /></span><span>{lang === "kk" ? "Қауіпсіздікке мән беретін цифрлық көмекші" : "Цифровой помощник с заботой о безопасности"}</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="halo halo-one" /><div className="halo halo-two" /><div className="orbital orbital-one" /><div className="orbital orbital-two" />
          <div className="hero-logo"><img src={publicAsset("komekshi-logo.jpg")} alt="" /></div>
          <div className="float-card float-card-top"><span className="float-icon"><Heart size={17} /></span><span>{lang === "kk" ? "Қамқорлық" : "Забота"}</span><i /></div>
          <div className="float-card float-card-bottom"><span className="float-icon"><Activity size={17} /></span><span>{lang === "kk" ? "Дұрыс бағыт" : "Верное направление"}</span><b>AI</b></div>
        </div><div className="hero-scroll"><span />{lang === "kk" ? "Төмен жылжытыңыз" : "Листайте вниз"}</div>
      </section>

      <section className="assistant-section section-wrap" id="assistant">
        <div className="section-heading"><span className="section-kicker"><Sparkles size={15} /> AI KOMEKSHI</span>
          <h2>{lang === "kk" ? <>Белгілеріңді жаз.<br /><span>Бағытыңды біл.</span></> : <>Опиши симптомы.<br /><span>Узнай, куда обратиться.</span></>}</h2>
          <p>{geminiEnabled
            ? lang === "kk" ? "Келісім берсең, Gemini белгілерді талдап, маман бағыты мен қауіпсіз алдын ала қадамдарды ұсынады." : "С твоего согласия Gemini разберёт симптомы и предложит направление специалиста и безопасные шаги до визита."
            : lang === "kk" ? "Белгілер браузерде талданады. Маманды және дәрігерге дейінгі қауіпсіз қадамдарды көруге болады." : "Симптомы разбираются в браузере. Здесь можно узнать направление специалиста и безопасные шаги до визита."}</p>
        </div>
        <div className="assistant-layout">
          <form className="search-card" onSubmit={submit}>
            <div className="search-card-top"><div className="assistant-avatar"><Sparkles size={18} /></div><div><strong>{lang === "kk" ? "Komekshi көмекшісі" : "Помощник Komekshi"}</strong><span><i />{lang === "kk" ? "Белгілерді қауіпсіз талдау" : "Безопасный разбор симптомов"}</span></div><div className="private-tag"><ShieldCheck size={14} />{t.identityNote}</div></div>
            <label htmlFor="symptoms">{t.searchLabel}</label><div className="textarea-wrap"><textarea id="symptoms" value={symptoms} maxLength={500} onChange={(e) => { setSymptoms(e.target.value); if (error) setError(""); }} placeholder={t.placeholder} /><span>{symptoms.length}/500</span></div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="sample-row"><span>{t.examples}:</span>{t.samples.map((example) => <button type="button" key={example} onClick={() => selectExample(example)}><Plus size={12} />{example}</button>)}</div>
            {geminiEnabled && <label className="gemini-consent"><input type="checkbox" checked={geminiConsent} onChange={(event) => setGeminiConsent(event.target.checked)} /><span>{t.geminiConsent}<small>{t.geminiDisclosure} <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">{t.googlePrivacy}</a></small></span></label>}
            <button className="primary-button analyze-button" type="submit" disabled={pending}>{pending ? <><span className="spinner" />{t.analyzing}</> : <><Search size={17} />{t.analyze}<ArrowRight size={16} /></>}</button>
            <p className="form-footnote"><ShieldCheck size={14} />{t.note}</p>
          </form>
          <div className="assistant-side"><div className="side-illustration"><div className="side-ring ring-a" /><div className="side-ring ring-b" /><div className="side-symbol"><Stethoscope size={46} strokeWidth={1.25} /></div><div className="side-orbit orbit-a"><Heart size={17} /></div><div className="side-orbit orbit-b"><Activity size={17} /></div><div className="side-spark spark-a" /><div className="side-spark spark-b" /></div>
            <div className="side-caption"><span>{lang === "kk" ? "Сенің саулығың маңызды" : "Твоё здоровье важно"}</span><small>{lang === "kk" ? "Алғашқы қадамды бірге жасайық" : "Сделаем первый шаг вместе"}</small></div>
          </div>
        </div>
        {analysis && <div className="result-card" id="result" aria-live="polite">
          <div className="result-header"><div className="result-badge"><Check size={17} /></div><div><span>{t.resultTitle}</span><small>{analysisSource === "gemini" ? t.geminiUsed : analysisSource === "fallback" ? t.geminiFallback : t.localUsed}</small></div><div className={analysis.urgent ? "priority-pill urgent" : "priority-pill"}><span />{analysis.urgent ? t.urgent : t.routine}</div></div>
          {analysis.urgent && <div className="emergency-box"><div className="emergency-symbol">!</div><div><strong>{t.emergencyTitle}</strong><p>{t.emergencyText}</p><div className="emergency-actions"><a href="tel:103">{t.call103}</a><a href="tel:112">{t.call112}</a></div></div></div>}
          <div className="result-grid"><div className="result-info"><span className="result-label"><Stethoscope size={15} />{t.specialistLabel}</span><strong className="specialist-name">{analysis.specialist}</strong><span className="result-label reason-label">{t.reasonLabel}</span><p>{analysis.reason}</p></div>
            <div className="result-info result-time"><button type="button" className="primary-button booking-toggle" onClick={() => setBookingOpen(!bookingOpen)} aria-expanded={bookingOpen}><CalendarDays size={16} />{bookingOpen ? t.bookingClose : t.bookingButton}<ArrowRight size={15} /></button></div>
          </div>
          {bookingOpen && <div className="booking-panel">
            <label className="booking-field"><span>{t.dateLabel}</span><input className="date-input" type="date" min={todayIso} value={appointmentDate} onChange={(event) => { if (event.target.value) setAppointmentDate(event.target.value); }} /></label>
            <div className="booking-field"><span>{t.timeTitle}</span><div className="time-options">{t.times.map((label, index) => <button type="button" key={label} className={time === index ? "selected" : ""} aria-pressed={time === index} onClick={() => setTime(index)}><Clock3 size={14} />{label}</button>)}</div></div>
            <div className="booking-field"><span>{t.placeTitle}</span><div className="place-options"><button type="button" className={placeMode === "suggested" ? "place-option selected" : "place-option"} onClick={() => setPlaceMode("suggested")} aria-pressed={placeMode === "suggested"}>{t.suggestedPlace}</button><button type="button" className={placeMode === "custom" ? "place-option selected" : "place-option"} onClick={() => setPlaceMode("custom")} aria-pressed={placeMode === "custom"}>{t.customPlace}</button></div>
              {placeMode === "suggested" ? <div className="place-recommendation"><strong>{analysis.specialist}</strong><p>{t.suggestedHint}</p></div> : <input className="custom-place-input" type="text" aria-label={t.placeTitle} value={customPlace} onChange={(event) => setCustomPlace(event.target.value)} placeholder={t.customPlacePlaceholder} />}
            </div>
            <div className="booking-summary"><CalendarDays size={15} /><span>{t.selectedDate}: <strong>{appointmentDateLabel}</strong> · <strong>{t.times[time]}</strong></span></div>
            {canOpenLocation ? <a className="primary-button doctor-link booking-open-link" href={mapSearch(locationQuery)} target="_blank" rel="noreferrer">{t.openIn2gis}<MapPin size={16} /></a> : <button type="button" className="primary-button doctor-link booking-open-link" disabled>{t.openIn2gis}<MapPin size={16} /></button>}
            <p className="booking-note">{t.bookingNotice}</p>
          </div>}
          <div className="action-guide">
            <h3><Check size={16} />{t.nextStepsTitle}</h3>
            <ul>{analysis.steps.map((step) => <li key={step}>{step}</li>)}</ul>
            <div className="source-links"><span>{t.sourceTitle}:</span>{analysis.sources.map((source) => <a key={source} href={healthLinks[source]} target="_blank" rel="noreferrer">{t.sourceNames[source]}<ArrowRight size={13} /></a>)}</div>
          </div>
          <div className="medicine-box"><div className="medicine-icon"><Pill size={19} /></div><div><strong>{t.medicineTitle}</strong><p>{t.medicineText}</p></div><a href={mapSearch("аптека Қызылорда")} target="_blank" rel="noreferrer" className="pharmacy-link">{t.pharmacy}<ArrowRight size={15} /></a></div>
          <p className="result-bottom"><ShieldCheck size={15} />{t.disclaimer}</p>
        </div>}
      </section>

      <section className="safety-section" id="safety"><div className="safety-glow" /><div className="section-wrap safety-inner">
        <div className="safety-copy"><span className="section-kicker"><ShieldCheck size={15} />{t.safetyEyebrow}</span><h2>{t.safetyTitle}</h2><p>{t.safetyBody}</p>
          <a className="safety-link" href="https://www.gov.kz/situations/55/intro" target="_blank" rel="noreferrer">{lang === "kk" ? "Денсаулық сақтау нұсқаулығы" : "Памятка о медицинской помощи"}<ArrowRight size={16} /></a>
        </div>
        <div className="safety-cards">{t.cards.map((item, index) => <article className="feature-card" key={item[0]}><div className={"feature-icon " + ["blue", "green", "coral"][index]}>{index === 0 ? <Search size={20} /> : index === 1 ? <CalendarDays size={20} /> : <MapPin size={20} />}</div><span className="feature-number">0{index + 1}</span><h3>{item[0]}</h3><p>{item[1]}</p>{index === 2 && <a href={mapSearch("аптека Қызылорда")} target="_blank" rel="noreferrer" aria-label={t.pharmacy}><ArrowRight size={17} /></a>}</article>)}</div>
      </div></section>
    </main>
    <footer className="footer"><a className="brand footer-brand" href="#home" onClick={(e) => { e.preventDefault(); navTo("home"); }}><span className="brand-mark"><img src={publicAsset("komekshi-logo.jpg")} alt="" /></span><span className="brand-name">komekshi<span>AI</span></span></a><p>{t.footer}</p><a href="https://www.gov.kz/situations/55/intro" target="_blank" rel="noreferrer">{t.disclaimerLink}<ArrowRight size={14} /></a><span className="copyright">© 2026 Komekshi AI</span></footer>
  </div>;
}

