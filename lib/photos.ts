import type { Locale } from "./i18n";

export interface SpaPhoto {
  id: string;
  src: string;
  srcSet: string;
  phoneSrc?: string;
  width: number;
  height: number;
  dataSource: "stand-in" | "library-057";
  dataSubject: string;
  pos?: string;
  alt: Record<Locale, string>;
}

/**
 * 13 distinct, visually vetted photographs in /public/assets/img/.
 * Never reuse any photo across sections on the homepage.
 */
export const SPA_PHOTOS = {
  hero: {
    id: "f77635787",
    src: "/assets/img/photo-f77635787-1280.webp",
    srcSet:
      "/assets/img/photo-f77635787-500.webp 500w, /assets/img/photo-f77635787-960.webp 960w, /assets/img/photo-f77635787-1280.webp 1280w",
    phoneSrc: "/assets/img/photo-f77635787-780x975.webp",
    width: 1280,
    height: 848,
    dataSource: "stand-in",
    dataSubject: "Banff mountain peaks and glacial lake",
    pos: "50% 48%",
    alt: {
      en: "Snow-dusted Rocky Mountain peaks and evergreen slopes above a glacial lake in Banff",
      fr: "Sommets enneigés des Rocheuses et pentes de conifères au-dessus d'un lac glaciaire à Banff",
      uk: "Засніжені вершини Скелястих гір і хвойні схили над льодовиковим озером у Банфі",
    },
  },
  visit: {
    id: "f95620693",
    src: "/assets/img/photo-f95620693.webp",
    srcSet:
      "/assets/img/photo-f95620693-500.webp 500w, /assets/img/photo-f95620693-960.webp 960w, /assets/img/photo-f95620693.webp 1280w",
    width: 1280,
    height: 848,
    dataSource: "stand-in",
    dataSubject: "Town of Banff and Bow River valley",
    pos: "50% 55%",
    alt: {
      en: "Town of Banff and the winding Bow River nestled beneath alpine peaks in daylight",
      fr: "La ville de Banff et la rivière Bow serpentant au pied des sommets alpins de jour",
      uk: "Місто Банф і звивиста річка Боу біля підніжжя альпійських вершин у денному світлі",
    },
  },
  offerTub: {
    id: "f52325110",
    src: "/assets/img/photo-f52325110.webp",
    srcSet:
      "/assets/img/photo-f52325110-500.webp 500w, /assets/img/photo-f52325110-960.webp 960w, /assets/img/photo-f52325110.webp 1280w",
    width: 1280,
    height: 853,
    dataSource: "stand-in",
    dataSubject: "Cedar soaking tub with wooden bucket",
    pos: "50% 50%",
    alt: {
      en: "Deep wooden soaking tub and timber bucket beside pale ceramic wall tiles",
      fr: "Baignoire profonde en bois et seau en cèdre près de carreaux de céramique clairs",
      uk: "Глибока дерев'яна купіль і відро з кедра біля світлої керамічної плитки",
    },
  },
  offerTea: {
    id: "f195540995",
    src: "/assets/img/photo-f195540995.webp",
    srcSet:
      "/assets/img/photo-f195540995-500.webp 500w, /assets/img/photo-f195540995-960.webp 960w, /assets/img/photo-f195540995.webp 1280w",
    width: 1280,
    height: 1280,
    dataSource: "stand-in",
    dataSubject: "Steeped ginger herbal tea in a clear glass cup",
    pos: "50% 50%",
    alt: {
      en: "Clear glass cup filled with steeped amber ginger herbal tea in soft daylight",
      fr: "Tasse en verre clair remplie de tisane au gingembre ambrée à la lumière naturelle",
      uk: "Прозора скляна чашка з настояним бурштиновим імбирним чаєм у м'якому світлі",
    },
  },
  pkgNordic: {
    id: "f61501320",
    src: "/assets/img/photo-f61501320.webp",
    srcSet:
      "/assets/img/photo-f61501320-500.webp 500w, /assets/img/photo-f61501320-960.webp 960w, /assets/img/photo-f61501320.webp 1280w",
    width: 1280,
    height: 962,
    dataSource: "stand-in",
    dataSubject: "Timber Finnish sauna interior with benches",
    pos: "50% 50%",
    alt: {
      en: "Timber Finnish sauna interior with slatted wooden benches and a small daylight window",
      fr: "Intérieur de sauna finlandais en bois avec bancs à lattes et petite fenêtre de jour",
      uk: "Інтер'єр фінської сауни з дерев'яними лавами та невеликим вікном денного світла",
    },
  },
  pkgDuo: {
    id: "m61856012",
    src: "/assets/img/photo-m61856012.webp",
    srcSet:
      "/assets/img/photo-m61856012-500.webp 500w, /assets/img/photo-m61856012-960.webp 960w, /assets/img/photo-m61856012.webp 1280w",
    width: 1280,
    height: 853,
    dataSource: "library-057",
    dataSubject: "detail",
    pos: "65% 55%",
    alt: {
      en: "Striped linen pillow on crisp white bedding beside a brass wall lamp and wood headboard",
      fr: "Oreiller en lin rayé sur une literie blanche près d'une applique en laiton et d'une tête de lit en bois",
      uk: "Смугаста лляна подушка на білій білизні біля настінної лампи та дерев'яного узголів'я",
    },
  },
  trioLamp: {
    id: "d88",
    src: "/assets/img/photo-d88.webp",
    srcSet:
      "/assets/img/photo-d88-500.webp 500w, /assets/img/photo-d88-960.webp 960w, /assets/img/photo-d88.webp 1280w",
    width: 1280,
    height: 1753,
    dataSource: "library-057",
    dataSubject: "detail",
    pos: "50% 45%",
    alt: {
      en: "Cream ceramic table lamp on a pale side table with low afternoon sun on a plaster wall",
      fr: "Lampe de table en céramique crème sur une table d'appoint baignée de soleil couchant",
      uk: "Кремова керамічна настільна лампа на столику у м'якому післяобідньому сонці",
    },
  },
  trioWindow: {
    id: "m61880133",
    src: "/assets/img/photo-m61880133.webp",
    srcSet:
      "/assets/img/photo-m61880133-500.webp 500w, /assets/img/photo-m61880133-960.webp 960w, /assets/img/photo-m61880133.webp 1280w",
    width: 1280,
    height: 1939,
    dataSource: "library-057",
    dataSubject: "detail",
    pos: "50% 60%",
    alt: {
      en: "Soft cushions on a bright window seat under white blinds with a small reading lamp on the sill",
      fr: "Coussins sur une banquette de fenêtre sous des stores blancs avec une petite lampe sur le rebord",
      uk: "М'які подушки на підвіконні під білими жалюзі з невеликою лампою на полиці",
    },
  },
  trioBlankets: {
    id: "m61777177",
    src: "/assets/img/photo-m61777177.webp",
    srcSet:
      "/assets/img/photo-m61777177-500.webp 500w, /assets/img/photo-m61777177-960.webp 960w, /assets/img/photo-m61777177.webp 1280w",
    width: 1280,
    height: 831,
    dataSource: "library-057",
    dataSubject: "detail",
    pos: "45% 50%",
    alt: {
      en: "Folded wool blankets in grey, moss, and cream knit stacked on a dark wooden table",
      fr: "Couvertures en laine pliées gris, mousse et crème empilées sur une table en bois foncé",
      uk: "Складені вовняні пледи сірого, мохового та кремового кольору на темному дерев'яному столі",
    },
  },
  chapterStones: {
    id: "f7996631",
    src: "/assets/img/photo-f7996631.webp",
    srcSet:
      "/assets/img/photo-f7996631-500.webp 500w, /assets/img/photo-f7996631-960.webp 960w, /assets/img/photo-f7996631.webp 1280w",
    width: 1280,
    height: 853,
    dataSource: "stand-in",
    dataSubject: "Heated river stones on a masonry sauna stove",
    pos: "50% 50%",
    alt: {
      en: "Rounded dark sauna stones piled atop a stone hearth beside stacked split birch logs",
      fr: "Pierres sombres arrondies empilées sur un poêle de sauna en pierre à côté de bûches de bouleau",
      uk: "Округлі темні камені на кам'яній печі сауни поруч із складеними березовими дровами",
    },
  },
  chapterBench: {
    id: "f154416236",
    src: "/assets/img/photo-f154416236.webp",
    srcSet:
      "/assets/img/photo-f154416236-500.webp 500w, /assets/img/photo-f154416236-960.webp 960w, /assets/img/photo-f154416236.webp 1280w",
    width: 1280,
    height: 853,
    dataSource: "stand-in",
    dataSubject: "Slatted cedar sauna bench and step on slate tiles",
    pos: "50% 50%",
    alt: {
      en: "Warm red-cedar sauna stool and slatted wooden bench set on matte grey floor tiles",
      fr: "Tabouret de sauna en cèdre rouge et banc à lattes posés sur un carrelage gris mat",
      uk: "Кедровий стілець і дерев'яна лава сауни на матовій сірій підлоговій плитці",
    },
  },
  chapterValley: {
    id: "f94067875",
    src: "/assets/img/photo-f94067875.webp",
    srcSet:
      "/assets/img/photo-f94067875-500.webp 500w, /assets/img/photo-f94067875-960.webp 960w, /assets/img/photo-f94067875.webp 1280w",
    width: 1280,
    height: 719,
    dataSource: "stand-in",
    dataSubject: "Bow Valley and Mount Rundle ridge in Banff",
    pos: "50% 50%",
    alt: {
      en: "Wide view across Bow Valley and Mount Rundle above the spruce forests of Banff",
      fr: "Vue panoramique sur la vallée de la Bow et le mont Rundle au-dessus des forêts d'épinettes de Banff",
      uk: "Широкий краєвид на долину Боу та гору Рандл над ялиновими лісами Банфа",
    },
  },
  closing: {
    id: "m61847874",
    src: "/assets/img/photo-m61847874.webp",
    srcSet:
      "/assets/img/photo-m61847874-500.webp 500w, /assets/img/photo-m61847874-960.webp 960w, /assets/img/photo-m61847874.webp 1280w",
    width: 1280,
    height: 1024,
    dataSource: "library-057",
    dataSubject: "detail",
    pos: "70% 60%",
    alt: {
      en: "Textured grey linen throw and dark wood headboard beside a white-framed window",
      fr: "Jeté en lin gris texturé et tête de lit en bois foncé près d'une fenêtre à cadre blanc",
      uk: "Текстурований сірий лляний плед і темне дерев'яне узголів'я біля білого вікна",
    },
  },
} satisfies Record<string, SpaPhoto>;

export function packagePhoto(slug: string): SpaPhoto {
  if (slug.includes("duo")) return SPA_PHOTOS.pkgDuo;
  return SPA_PHOTOS.pkgNordic;
}

export function servicePhoto(slug: string): SpaPhoto {
  if (slug.includes("stone")) return SPA_PHOTOS.chapterStones;
  if (slug.includes("smudge")) return SPA_PHOTOS.pkgNordic;
  if (slug.includes("aroma")) return SPA_PHOTOS.offerTea;
  if (slug.includes("facial")) return SPA_PHOTOS.trioLamp;
  if (slug.includes("deep")) return SPA_PHOTOS.chapterBench;
  if (slug.includes("swedish")) return SPA_PHOTOS.trioBlankets;
  return SPA_PHOTOS.offerTub;
}
