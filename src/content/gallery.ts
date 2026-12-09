import type { StaticImageData } from "next/image";
import type { Localized } from "@/i18n/config";
import img01 from "@/assets/gallery/01.webp";
import img02 from "@/assets/gallery/02.webp";
import img10 from "@/assets/gallery/10.webp";
import masa from "@/assets/gallery/a-masa.webp";
import ogrenciler from "@/assets/gallery/a-ogrenciler.webp";
import terapist from "@/assets/gallery/a-terapist.webp";

export type GalleryItem = {
  image: StaticImageData;
  /** A short label above the row, such as the area of daily life. */
  topic: Localized;
  caption: Localized;
  /** One sentence beside the picture; only what the project says or plans. */
  text: Localized;
  alt: Localized;
};

/**
 * Illustrative pictures of the printed mug in everyday life, shown on the
 * home page after the story. They are not the project's real users or
 * models. Full-size originals are kept locally in design/gallery/ (not in
 * the repository).
 */
export const gallery: GalleryItem[] = [
  {
    image: img01,
    topic: { en: "Eating and drinking", tr: "Yeme ve içme", sr: "Jelo i piće" },
    caption: { en: "Freshly printed, with two handles", tr: "Baskıdan yeni çıkmış, iki kulplu", sr: "Tek odštampana, sa dve drške" },
    text: {
      en: "Two wide handles make the mug easier to hold with both hands or with the whole palm.",
      tr: "İki geniş kulp, kupayı iki elle ya da tüm avuçla tutmayı kolaylaştırır.",
      sr: "Dve široke drške olakšavaju da se šolja drži objema rukama ili celim dlanom.",
    },
    alt: {
      en: "A hand holds a teal 3D-printed mug with two handles, fine layer lines and the 3D Care mark.",
      tr: "Bir el, ince katman çizgileri ve 3D Care işareti olan iki kulplu turkuaz bir 3D baskı kupayı tutuyor.",
      sr: "Ruka drži tirkiznu 3D odštampanu šolju sa dve drške, finim linijama slojeva i znakom 3D Care.",
    },
  },
  {
    image: img02,
    topic: { en: "Eating and drinking", tr: "Yeme ve içme", sr: "Jelo i piće" },
    caption: { en: "Morning coffee, without help", tr: "Sabah kahvesi, yardım almadan", sr: "Jutarnja kafa, bez tuđe pomoći" },
    text: { en: "The morning from the story: a cup of coffee, on your own.", tr: "Hikâyedeki sabah: bir fincan kahve, kendi başına.", sr: "Jutro iz priče: šolja kafe, samostalno." },
    alt: {
      en: "An adult drinks steaming coffee from the teal printed mug at a wooden kitchen table.",
      tr: "Bir yetişkin, ahşap mutfak masasında turkuaz baskı kupadan dumanı tüten kahvesini içiyor.",
      sr: "Odrasla osoba za drvenim kuhinjskim stolom pije kafu koja se puši iz tirkizne odštampane šolje.",
    },
  },
  {
    image: terapist,
    topic: { en: "Testing", tr: "Test", sr: "Testiranje" },
    caption: { en: "Tried out with a therapist", tr: "Bir terapistle birlikte deneniyor", sr: "Isprobavanje sa terapeutom" },
    text: {
      en: "Every model is tried out by the people who will use it and their therapists before it is published.",
      tr: "Her model yayımlanmadan önce onu kullanacak kişiler ve terapistleri tarafından deneniyor.",
      sr: "Svaki model pre objavljivanja isprobavaju ljudi koji će ga koristiti i njihovi terapeuti.",
    },
    alt: {
      en: "An adult lifts the teal printed mug with both hands while a therapist beside them takes notes.",
      tr: "Bir yetişkin turkuaz baskı kupayı iki eliyle kaldırıyor, yanındaki terapist not alıyor.",
      sr: "Odrasla osoba podiže tirkiznu odštampanu šolju objema rukama, dok terapeut pored nje pravi beleške.",
    },
  },
  {
    image: masa,
    topic: { en: "At the table", tr: "Masada", sr: "Za stolom" },
    caption: { en: "Within reach", tr: "Uzanınca elinin altında", sr: "Nadohvat ruke" },
    text: {
      en: "A handle on each side: whichever hand reaches for it, there is one to hold.",
      tr: "Her iki yanda bir kulp: hangi el uzanırsa uzansın, tutacak bir yer var.",
      sr: "Drška sa svake strane: koja god ruka da se ispruži, ima za šta da se uhvati.",
    },
    alt: {
      en: "A wheelchair user at a dining table reaches for the steaming teal printed mug beside a plate.",
      tr: "Yemek masasındaki tekerlekli sandalye kullanıcısı, tabağın yanındaki dumanı tüten turkuaz baskı kupaya uzanıyor.",
      sr: "Korisnik invalidskih kolica za trpezarijskim stolom poseže za tirkiznom odštampanom šoljom koja se puši pored tanjira.",
    },
  },
  {
    image: ogrenciler,
    topic: { en: "Education", tr: "Eğitim", sr: "Obrazovanje" },
    caption: { en: "Off the bed, into the hand", tr: "Tabladan ele", sr: "Sa podloge u ruku" },
    text: {
      en: "The vocational schools in Ludbreg and Gölcük design and print the prototypes.",
      tr: "Ludbreg ve Gölcük'teki meslek okulları prototipleri tasarlayıp basıyor.",
      sr: "Stručne škole u Ludbregu i Gelčuku dizajniraju i štampaju prototipove.",
    },
    alt: {
      en: "A student lifts the freshly printed teal mug off a 3D printer's bed while two classmates look on.",
      tr: "Bir öğrenci yeni basılmış turkuaz kupayı 3D yazıcının tablasından alıyor, iki arkadaşı izliyor.",
      sr: "Učenik skida tek odštampanu tirkiznu šolju sa podloge 3D štampača, dok dvoje drugova iz razreda gleda.",
    },
  },
  {
    image: img10,
    topic: { en: "Training", tr: "Eğitim", sr: "Obuka" },
    caption: { en: "A trainer introduces the printer", tr: "Eğitmen yazıcıyı tanıtıyor", sr: "Trener predstavlja štampač" },
    text: { en: "Every model comes with a guide for trainers and care staff.", tr: "Her model, eğitmenler ve bakım personeli için bir kullanım rehberiyle geliyor.", sr: "Svaki model dolazi sa vodičem za trenere i negovatelje." },
    alt: {
      en: "A trainer shows the teal two-handled mug to a small group of adults beside a 3D printer.",
      tr: "Bir eğitmen, 3D yazıcının yanında küçük bir yetişkin grubuna turkuaz iki kulplu kupayı gösteriyor.",
      sr: "Trener pored 3D štampača pokazuje tirkiznu šolju sa dve drške maloj grupi odraslih.",
    },
  },
];
