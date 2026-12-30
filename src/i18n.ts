export type LangCode = 'en' | 'te' | 'hi' | 'es' | 'fr' | 'de' | 'ja';

export interface LangOption {
  code: LangCode;
  label: string;
  native: string;
}

export const LANGUAGES: LangOption[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
];

export interface WorldLangOption {
  code: string;
  label: string;
  native: string;
  coreCode?: LangCode;
}

export const WORLD_LANGUAGES: WorldLangOption[] = [
  { code: 'en', label: 'English', native: 'English', coreCode: 'en' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', coreCode: 'te' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', coreCode: 'hi' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
  { code: 'es', label: 'Spanish', native: 'Español', coreCode: 'es' },
  { code: 'fr', label: 'French', native: 'Français', coreCode: 'fr' },
  { code: 'de', label: 'German', native: 'Deutsch', coreCode: 'de' },
  { code: 'it', label: 'Italian', native: 'Italiano' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
  { code: 'nl', label: 'Dutch', native: 'Nederlands' },
  { code: 'ru', label: 'Russian', native: 'Русский' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'fa', label: 'Persian', native: 'فارسی' },
  { code: 'tr', label: 'Turkish', native: 'Türkçe' },
  { code: 'pl', label: 'Polish', native: 'Polski' },
  { code: 'uk', label: 'Ukrainian', native: 'Українська' },
  { code: 'sv', label: 'Swedish', native: 'Svenska' },
  { code: 'no', label: 'Norwegian', native: 'Norsk' },
  { code: 'da', label: 'Danish', native: 'Dansk' },
  { code: 'fi', label: 'Finnish', native: 'Suomi' },
  { code: 'el', label: 'Greek', native: 'Ελληνικά' },
  { code: 'cs', label: 'Czech', native: 'Čeština' },
  { code: 'ro', label: 'Romanian', native: 'Română' },
  { code: 'hu', label: 'Hungarian', native: 'Magyar' },
  { code: 'he', label: 'Hebrew', native: 'עברית' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', native: '简体中文' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', native: '繁體中文' },
  { code: 'ja', label: 'Japanese', native: '日本語', coreCode: 'ja' },
  { code: 'ko', label: 'Korean', native: '한국어' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'ms', label: 'Malay', native: 'Bahasa Melayu' },
  { code: 'vi', label: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'th', label: 'Thai', native: 'ไทย' },
  { code: 'fil', label: 'Filipino', native: 'Filipino' },
  { code: 'sw', label: 'Swahili', native: 'Kiswahili' },
];

export interface UiStrings {
  navCatalog: string;
  navLive: string;
  navLinks: string;
  navFavorites: string;
  heroTitleSuffix: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  liveTitle: string;
  liveSubtitle: string;
  favTitle: string;
  favSubtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  totalUnique: string;
  acrossCollections: string;
  openTool: string;
  viewLink: string;
  builtInLive: string;
  extractedLink: string;
  savedTools: string;
  settings: string;
  language: string;
  theme: string;
  light: string;
  dark: string;
  recent: string;
  resetFilters: string;
  noMatches: string;
  noFavorites: string;
  browseCatalog: string;
  allSubcats: string;
  previous: string;
  next: string;
  backToCatalog: string;
  showing: string;
}

export const TRANSLATIONS: Record<LangCode, UiStrings> = {
  en: {
    navCatalog: 'Catalog',
    navLive: 'Live Tools',
    navLinks: 'Link Index',
    navFavorites: 'Favorites',
    heroTitleSuffix: 'tools,',
    heroTitleLine2: 'one tidy index.',
    heroSubtitle:
      'PDF, Image, Data, Design, Media, Business, Money, Math & Science, Everyday, and Developer utilities — all searchable in one fast private workspace.',
    liveTitle: 'Interactive tools running locally.',
    liveSubtitle:
      'Ready-to-use browser tools across your selected categories. Zero uploads, zero waiting, instant results.',
    favTitle: 'Your saved tools.',
    favSubtitle: 'Starred tools stay stored locally in this browser for instant access anytime.',
    searchPlaceholder: 'Search tools, categories, or slugs… (press /)',
    allCategories: 'All categories',
    totalUnique: 'Total unique tools',
    acrossCollections: 'Across 10 curated categories · 0 uploads',
    openTool: 'Open tool',
    viewLink: 'View link',
    builtInLive: 'Built-in live',
    extractedLink: 'Extracted link',
    savedTools: 'saved tools',
    settings: 'Settings',
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    recent: 'Recently opened',
    resetFilters: 'Reset filters',
    noMatches: 'No matching tools',
    noFavorites: 'No saved tools yet',
    browseCatalog: 'Browse catalog',
    allSubcats: 'All subcategories',
    previous: 'Previous',
    next: 'Next',
    backToCatalog: 'Back to catalog',
    showing: 'Showing',
  },
  te: {
    navCatalog: 'కేటలాగ్',
    navLive: 'లైవ్ టూల్స్',
    navLinks: 'లింక్ ఇండెక్స్',
    navFavorites: 'ఇష్టమైనవి',
    heroTitleSuffix: 'టూల్స్,',
    heroTitleLine2: 'ఒకే క్లీన్ ఇండెక్స్.',
    heroSubtitle:
      'PDF, ఇమేజ్, డేటా, డిజైన్, మీడియా, బిజినెస్, మనీ, మ్యాథ్ & సైన్స్, ఎవ్రీడే మరియు డెవలపర్ టూల్స్ అన్నీ ఒకే ప్రైవేట్ వర్క్‌స్పేస్‌లో.',
    liveTitle: 'లోకల్‌గా పనిచేసే లైవ్ టూల్స్.',
    liveSubtitle: 'ఫైల్ అప్‌లోడ్ లేకుండా నేరుగా మీ బ్రౌజర్‌లోనే ఉపయోగించే టూల్స్.',
    favTitle: 'మీరు సేవ్ చేసిన టూల్స్.',
    favSubtitle: 'తక్షణ యాక్సెస్ కోసం మీ స్టార్ చేసిన టూల్స్ ఈ బ్రౌజర్‌లోనే భద్రపరచబడ్డాయి.',
    searchPlaceholder: 'టూల్స్ లేదా వర్గాలను వెతకండి… ( / )',
    allCategories: 'అన్ని వర్గాలు',
    totalUnique: 'మొత్తం ప్రత్యేక టూల్స్',
    acrossCollections: '10 ఎంపిక చేసిన వర్గాల్లో · 0 అప్‌లోడ్స్',
    openTool: 'ఓపెన్ చేయండి',
    viewLink: 'లింక్ చూడండి',
    builtInLive: 'ఇన్‌బిల్ట్ లైవ్',
    extractedLink: 'లింక్ డైరెక్టరీ',
    savedTools: 'సేవ్ చేసిన టూల్స్',
    settings: 'సెట్టింగ్‌లు',
    language: 'భాష',
    theme: 'థీమ్',
    light: 'లైట్',
    dark: 'డార్క్',
    recent: 'ఇటీవల ఓపెన్ చేసినవి',
    resetFilters: 'ఫిల్టర్లు రీసెట్',
    noMatches: 'టూల్స్ కనుగొనబడలేదు',
    noFavorites: 'ఇంకా సేవ్ చేసిన టూల్స్ లేవు',
    browseCatalog: 'కేటలాగ్ చూడండి',
    allSubcats: 'అన్ని ఉపవర్గాలు',
    previous: 'మునుపటి',
    next: 'తదుపరి',
    backToCatalog: 'తిరిగి కేటలాగ్‌కు',
    showing: 'చూపిస్తోంది',
  },
  hi: {
    navCatalog: 'कैटलॉग',
    navLive: 'लाइव टूल्स',
    navLinks: 'लिंक इंडेक्स',
    navFavorites: 'पसंदीदा',
    heroTitleSuffix: 'टूल्स,',
    heroTitleLine2: 'एक साफ इंडेक्स।',
    heroSubtitle:
      'PDF, इमेज, डेटा, डिज़ाइन, मीडिया, बिज़नेस, मनी, मैथ & साइंस, एवरीडे और डेवलपर टूल्स — सब एक ही तेज़ प्राइवेट वर्कस्पेस में।',
    liveTitle: 'लोकल चलने वाले लाइव टूल्स।',
    liveSubtitle: 'बिना किसी फ़ाइल अपलोड के सीधे आपके ब्राउज़र में काम करने वाले टूल्स।',
    favTitle: 'आपके सेव किए गए टूल्स।',
    favSubtitle: 'त्वरित उपयोग के लिए आपके पसंदीदा टूल्स इस ब्राउज़र में सेव रहते हैं।',
    searchPlaceholder: 'टूल्स या कैटेगरी खोजें… ( / )',
    allCategories: 'सभी कैटेगरी',
    totalUnique: 'कुल यूनिक टूल्स',
    acrossCollections: '10 चुनिंदा कैटेगरी में · 0 अपलोड',
    openTool: 'खोलें',
    viewLink: 'लिंक देखें',
    builtInLive: 'इनबिल्ट लाइव',
    extractedLink: 'एक्सट्रैक्ट लिंक',
    savedTools: 'सेव टूल्स',
    settings: 'सेटिंग्स',
    language: 'भाषा',
    theme: 'थीम',
    light: 'लाइट',
    dark: 'डार्क',
    recent: 'हाल ही में खोले गए',
    resetFilters: 'फ़िल्टर रीसेट करें',
    noMatches: 'कोई टूल नहीं मिला',
    noFavorites: 'अभी कोई पसंदीदा टूल नहीं है',
    browseCatalog: 'कैटलॉग देखें',
    allSubcats: 'सभी सबकैटेगरी',
    previous: 'पिछला',
    next: 'अगला',
    backToCatalog: 'कैटलॉग पर लौटें',
    showing: 'दिखा रहे हैं',
  },
  es: {
    navCatalog: 'Catálogo',
    navLive: 'En vivo',
    navLinks: 'Enlaces',
    navFavorites: 'Favoritos',
    heroTitleSuffix: 'herramientas,',
    heroTitleLine2: 'un índice ordenado.',
    heroSubtitle:
      'Utilidades de PDF, Imagen, Datos, Diseño, Media, Negocios, Dinero, Matemáticas, Uso diario y Desarrollo en un solo espacio privado.',
    liveTitle: 'Herramientas locales en vivo.',
    liveSubtitle: 'Ejecución directa en tu navegador, sin subir archivos.',
    favTitle: 'Tus herramientas guardadas.',
    favSubtitle: 'Tus favoritos se guardan localmente en este navegador.',
    searchPlaceholder: 'Buscar herramientas o categorías… (pulsa /)',
    allCategories: 'Todas las categorías',
    totalUnique: 'Total de herramientas',
    acrossCollections: 'En 10 categorías · 0 subidas',
    openTool: 'Abrir',
    viewLink: 'Ver enlace',
    builtInLive: 'Integrada',
    extractedLink: 'Enlace',
    savedTools: 'guardadas',
    settings: 'Ajustes',
    language: 'Idioma',
    theme: 'Tema',
    light: 'Claro',
    dark: 'Oscuro',
    recent: 'Abiertas recientemente',
    resetFilters: 'Restablecer filtros',
    noMatches: 'Sin resultados',
    noFavorites: 'Aún no hay favoritos',
    browseCatalog: 'Explorar catálogo',
    allSubcats: 'Todas las subcategorías',
    previous: 'Anterior',
    next: 'Siguiente',
    backToCatalog: 'Volver al catálogo',
    showing: 'Mostrando',
  },
  fr: {
    navCatalog: 'Catalogue',
    navLive: 'Outils live',
    navLinks: 'Index liens',
    navFavorites: 'Favoris',
    heroTitleSuffix: 'outils,',
    heroTitleLine2: 'un index clair.',
    heroSubtitle:
      'Outils PDF, Image, Données, Design, Média, Business, Finance, Maths, Quotidien et Développeur réunis dans un espace privé.',
    liveTitle: 'Outils locaux intégrés.',
    liveSubtitle: 'Tout fonctionne directement dans votre navigateur, sans envoi de fichiers.',
    favTitle: 'Vos outils enregistrés.',
    favSubtitle: 'Conservés localement dans ce navigateur pour un accès rapide.',
    searchPlaceholder: 'Rechercher un outil… (touche /)',
    allCategories: 'Toutes catégories',
    totalUnique: 'Total d’outils uniques',
    acrossCollections: 'Sur 10 catégories · 0 envoi',
    openTool: 'Ouvrir',
    viewLink: 'Voir lien',
    builtInLive: 'Intégré',
    extractedLink: 'Lien extrait',
    savedTools: 'enregistrés',
    settings: 'Paramètres',
    language: 'Langue',
    theme: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    recent: 'Récemment ouverts',
    resetFilters: 'Réinitialiser',
    noMatches: 'Aucun résultat',
    noFavorites: 'Aucun favori pour l’instant',
    browseCatalog: 'Voir le catalogue',
    allSubcats: 'Toutes sous-catégories',
    previous: 'Précédent',
    next: 'Suivant',
    backToCatalog: 'Retour au catalogue',
    showing: 'Affichage',
  },
  de: {
    navCatalog: 'Katalog',
    navLive: 'Live-Tools',
    navLinks: 'Link-Index',
    navFavorites: 'Favoriten',
    heroTitleSuffix: 'Tools,',
    heroTitleLine2: 'ein klarer Index.',
    heroSubtitle:
      'PDF, Bild, Daten, Design, Medien, Business, Geld, Mathe, Alltag und Entwickler-Werkzeuge gebündelt in einem privaten Arbeitsbereich.',
    liveTitle: 'Lokale Live-Tools.',
    liveSubtitle: 'Läuft vollständig im Browser ohne Datei-Upload.',
    favTitle: 'Gespeicherte Tools.',
    favSubtitle: 'Lokal in diesem Browser gespeichert.',
    searchPlaceholder: 'Tools suchen… (Taste /)',
    allCategories: 'Alle Kategorien',
    totalUnique: 'Eindeutige Tools gesamt',
    acrossCollections: 'Über 10 Kategorien · 0 Uploads',
    openTool: 'Öffnen',
    viewLink: 'Link ansehen',
    builtInLive: 'Integriert',
    extractedLink: 'Externer Link',
    savedTools: 'gespeichert',
    settings: 'Einstellungen',
    language: 'Sprache',
    theme: 'Design',
    light: 'Hell',
    dark: 'Dunkel',
    recent: 'Zuletzt geöffnet',
    resetFilters: 'Filter zurücksetzen',
    noMatches: 'Keine Treffer',
    noFavorites: 'Noch keine Favoriten',
    browseCatalog: 'Katalog öffnen',
    allSubcats: 'Alle Unterkategorien',
    previous: 'Zurück',
    next: 'Weiter',
    backToCatalog: 'Zurück zum Katalog',
    showing: 'Zeige',
  },
  ja: {
    navCatalog: 'カタログ',
    navLive: 'ライブツール',
    navLinks: 'リンク一覧',
    navFavorites: 'お気に入り',
    heroTitleSuffix: 'ツール、',
    heroTitleLine2: 'ひとつの索引。',
    heroSubtitle:
      'PDF・画像・データ・デザイン・メディア・ビジネス・お金・数学科学・日常・開発の10カテゴリをひとつに集約。',
    liveTitle: 'ブラウザで動くツール。',
    liveSubtitle: 'アップロード不要で端末内で即座に処理できます。',
    favTitle: '保存済みツール。',
    favSubtitle: 'このブラウザにローカル保存されています。',
    searchPlaceholder: 'ツールを検索… ( / )',
    allCategories: 'すべて',
    totalUnique: '収録ツール総数',
    acrossCollections: '厳選10カテゴリ · アップロードなし',
    openTool: '開く',
    viewLink: 'リンク',
    builtInLive: '内蔵ツール',
    extractedLink: '抽出リンク',
    savedTools: '件保存',
    settings: '設定',
    language: '言語',
    theme: 'テーマ',
    light: 'ライト',
    dark: 'ダーク',
    recent: '最近開いたツール',
    resetFilters: 'リセット',
    noMatches: '一致するツールがありません',
    noFavorites: 'お気に入りはまだありません',
    browseCatalog: 'カタログを見る',
    allSubcats: 'すべてのサブカテゴリ',
    previous: '前へ',
    next: '次へ',
    backToCatalog: 'カタログへ戻る',
    showing: '表示中',
  },
};
