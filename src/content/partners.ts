import type { Localized } from "@/i18n/config";

export type Partner = {
  name: string;
  shortName: string;
  country: Localized;
  city: string;
  type: Localized;
  role: Localized;
  website?: string;
  coordinator?: boolean;
};

export const partners: Partner[] = [
  {
    name: "Društvo terapeuta specijalne edukacije i rehabilitacije",
    shortName: "DTSER",
    country: { en: "Serbia", tr: "Sırbistan", sr: "Srbija" },
    city: "Belgrade",
    type: { en: "Association of therapists", tr: "Terapistler derneği", sr: "Udruženje terapeuta" },
    role: {
      en: "Coordinates the project and leads needs analysis and model specification.",
      tr: "Projeyi koordine ediyor; ihtiyaç analizi ve model tanımına liderlik ediyor.",
      sr: "Koordinira projekat i vodi analizu potreba i specifikaciju modela.",
    },
    coordinator: true,
  },
  {
    name: "Srednja škola Ludbreg",
    shortName: "Ludbreg",
    country: { en: "Croatia", tr: "Hırvatistan", sr: "Hrvatska" },
    city: "Ludbreg",
    type: { en: "Vocational secondary school", tr: "Mesleki ortaöğretim okulu", sr: "Srednja stručna škola" },
    role: {
      en: "Leads design, prototyping and printability checks of the models.",
      tr: "Modellerin tasarımına, prototiplenmesine ve basılabilirlik kontrollerine liderlik ediyor.",
      sr: "Vodi dizajn, izradu prototipova i proveru da li se modeli mogu odštampati.",
    },
    website: "https://www.ssludbreg.hr",
  },
  {
    name: "Gölcük Şehit Volkan Tantürk Mesleki ve Teknik Anadolu Lisesi",
    shortName: "Gölcük VTAHS",
    country: { en: "Türkiye", tr: "Türkiye", sr: "Turska" },
    city: "Gölcük, Kocaeli",
    type: { en: "Vocational and technical high school", tr: "Mesleki ve teknik Anadolu lisesi", sr: "Stručna i tehnička srednja škola" },
    role: {
      en: "Co-leads model development and hosts the second testing cycle.",
      tr: "Model geliştirmeye eş liderlik ediyor ve ikinci test döngüsüne ev sahipliği yapıyor.",
      sr: "Zajedno vodi razvoj modela i domaćin je drugog ciklusa testiranja.",
    },
  },
  {
    name: "Do-Re-Mi",
    shortName: "Do-Re-Mi",
    country: { en: "Latvia", tr: "Letonya", sr: "Letonija" },
    city: "Jēkabpils",
    type: { en: "Music education association", tr: "Müzik eğitimi derneği", sr: "Udruženje za muzičko obrazovanje" },
    role: {
      en: "Brings expertise in accessible music and creative learning, and tests models with users.",
      tr: "Erişilebilir müzik ve yaratıcı öğrenme deneyimini katıyor, modelleri kullanıcılarla test ediyor.",
      sr: "Donosi iskustvo u pristupačnoj muzici i kreativnom učenju i testira modele sa korisnicima.",
    },
  },
  {
    name: "Future Focus Ltd",
    shortName: "Future Focus",
    country: { en: "Malta", tr: "Malta", sr: "Malta" },
    city: "Floriana",
    type: { en: "Adult education centre", tr: "Yetişkin eğitimi merkezi", sr: "Centar za obrazovanje odraslih" },
    role: {
      en: "Leads the training programme and the online training package.",
      tr: "Eğitim programına ve online eğitim paketine liderlik ediyor.",
      sr: "Vodi program obuke i onlajn paket obuke.",
    },
    website: "https://www.futurefocus.com.mt",
  },
  {
    name: "Akgün Yaratıcı Fikirler Derneği",
    shortName: "ACIA",
    country: { en: "Türkiye", tr: "Türkiye", sr: "Turska" },
    city: "Ankara",
    type: { en: "Non-profit association", tr: "Kâr amacı gütmeyen dernek", sr: "Neprofitno udruženje" },
    role: {
      en: "Leads dissemination and sustainability, and runs this website and the open repository.",
      tr: "Yaygınlaştırma ve sürdürülebilirliğe liderlik ediyor; bu siteyi ve açık depoyu yönetiyor.",
      sr: "Vodi diseminaciju i održivost i upravlja ovim sajtom i otvorenim repozitorijumom.",
    },
  },
  {
    name: "Negalią turinčių asmenų centras „Korys“",
    shortName: "KORYS",
    country: { en: "Lithuania", tr: "Litvanya", sr: "Litvanija" },
    city: "Kaunas",
    type: { en: "Day centre for persons with disabilities", tr: "Engelli bireyler için gündüz merkezi", sr: "Dnevni centar za osobe sa invaliditetom" },
    role: {
      en: "Hosts the first testing cycle with adults with disabilities and their carers.",
      tr: "Engelli yetişkinler ve bakım verenleriyle ilk test döngüsüne ev sahipliği yapıyor.",
      sr: "Domaćin je prvog ciklusa testiranja sa odraslim osobama sa invaliditetom i njihovim negovateljima.",
    },
    website: "https://www.ntackorys.lt",
  },
];
