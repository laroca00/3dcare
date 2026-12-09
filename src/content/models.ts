import type { Localized } from "@/i18n/config";

export type Model = {
  slug: string;
  /** True until the real, validated model replaces this entry. */
  template: boolean;
  name: Localized;
  summary: Localized;
  use: Localized;
  users: Localized;
  difficulty: "easy" | "medium" | "advanced";
  printTime: string;
  material: string;
  layer: string;
  infill: string;
};

export const models: Model[] = [
  {
    slug: "easy-grip-mug",
    template: true,
    name: { en: "Easy-grip mug handle", tr: "Kolay tutulan kupa kulpu", sr: "Drška za šolju za lak hvat" },
    summary: {
      en: "A wide handle that clips onto a standard mug so it can be held with the whole hand.",
      tr: "Standart bir kupaya takılan geniş kulp; kupa tüm elle kavranabilir.",
      sr: "Široka drška koja se kači na standardnu šolju, pa se šolja može držati celom šakom.",
    },
    use: { en: "Eating and drinking", tr: "Yeme ve içme", sr: "Jelo i piće" },
    users: {
      en: "People with limited grip strength or tremor",
      tr: "Tutma gücü sınırlı ya da eli titreyen kişiler",
      sr: "Osobe sa slabijim stiskom šake ili tremorom",
    },
    difficulty: "easy",
    printTime: "2 h 40 min",
    material: "PLA",
    layer: "0.2 mm",
    infill: "20 %",
  },
  {
    slug: "cutlery-handle",
    template: true,
    name: { en: "Adaptive cutlery handle", tr: "Uyarlanabilir çatal-kaşık sapı", sr: "Prilagodljiva drška za pribor za jelo" },
    summary: {
      en: "A thicker, textured sleeve that slides over standard cutlery for a softer, safer grip.",
      tr: "Standart çatal-kaşığın üzerine geçen kalın, dokulu kılıf; daha yumuşak ve güvenli tutuş sağlar.",
      sr: "Deblja, teksturisana navlaka koja se navlači na standardni pribor za jelo za mekši i sigurniji hvat.",
    },
    use: { en: "Eating and drinking", tr: "Yeme ve içme", sr: "Jelo i piće" },
    users: {
      en: "People with limited hand mobility",
      tr: "El hareketleri kısıtlı kişiler",
      sr: "Osobe sa ograničenom pokretljivošću šake",
    },
    difficulty: "medium",
    printTime: "1 h 50 min",
    material: "TPU / PLA",
    layer: "0.2 mm",
    infill: "15 %",
  },
  {
    slug: "instrument-adapter",
    template: true,
    name: { en: "Music instrument adapter", tr: "Müzik aleti adaptörü", sr: "Adapter za muzički instrument" },
    summary: {
      en: "A holder that lets a player strike or strum an instrument without fine finger movements.",
      tr: "İnce parmak hareketi gerektirmeden bir çalgıya vurmayı ya da tellerine dokunmayı sağlayan tutucu.",
      sr: "Držač koji omogućava da se udara po instrumentu ili prebiraju žice bez finih pokreta prstiju.",
    },
    use: { en: "Music and creative learning", tr: "Müzik ve yaratıcı öğrenme", sr: "Muzika i kreativno učenje" },
    users: {
      en: "Learners with motor impairments in music sessions",
      tr: "Müzik etkinliklerinde motor bozukluğu olan öğrenenler",
      sr: "Polaznici sa motoričkim smetnjama na muzičkim radionicama",
    },
    difficulty: "advanced",
    printTime: "4 h 10 min",
    material: "PETG",
    layer: "0.16 mm",
    infill: "30 %",
  },
];

export const getModel = (slug: string) => models.find((m) => m.slug === slug);
