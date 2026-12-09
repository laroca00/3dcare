import type { StaticImageData } from "next/image";
import type { Localized } from "@/i18n/config";
import kahraman from "@/assets/gallery/b-kahraman.webp";
import katmanlar from "@/assets/gallery/b-katmanlar.webp";
import makro from "@/assets/gallery/b-makro.webp";
import malzeme from "@/assets/gallery/b-malzeme.webp";
import renkler from "@/assets/gallery/b-renkler.webp";
import tabla from "@/assets/gallery/b-tabla.webp";
import tarih from "@/assets/gallery/b-tarih.webp";
import tutma from "@/assets/gallery/b-tutma.webp";

export type PackageCard = {
  image: StaticImageData;
  title: Localized;
  /** A short line under the title, in capitals on the page. */
  note: Localized;
  alt: Localized;
};

/**
 * What comes out of the open model package at the end of "design and print":
 * how a model is shared, printed, adapted and tested. Illustrative pictures;
 * every line follows the project application.
 */
export const packageCards: PackageCard[] = [
  {
    image: kahraman,
    title: { en: "An open file", tr: "Açık bir dosya", sr: "Otvorena datoteka" },
    note: { en: "Free to download, print and adapt", tr: "Ücretsiz indir, bas, uyarla", sr: "Besplatno preuzmi, odštampaj, prilagodi" },
    alt: { en: "The teal printed mug with two handles on a yellow backdrop in hard sunlight.", tr: "Sert güneş ışığında sarı fonda iki kulplu turkuaz baskı kupa.", sr: "Tirkizna odštampana šolja sa dve drške na žutoj pozadini, na jakom suncu." },
  },
  {
    image: tutma,
    title: { en: "Adapted to the hand", tr: "Ele göre uyarlanır", sr: "Prilagođena ruci" },
    note: { en: "Two handles · one handle · T-grip", tr: "İki kulp · tek kulp · T tutamak", sr: "Dve drške · jedna drška · T-drška" },
    alt: { en: "Three teal printed mugs side by side: with two handles, one handle and two T-grips.", tr: "Yan yana üç turkuaz baskı kupa: iki kulplu, tek kulplu ve iki T tutamaklı.", sr: "Tri tirkizne odštampane šolje jedna pored druge: sa dve drške, sa jednom drškom i sa dve T-drške." },
  },
  {
    image: katmanlar,
    title: { en: "Print settings included", tr: "Baskı ayarları içinde", sr: "Podešavanja štampe uključena" },
    note: { en: "About 300 layers of 0.3 mm", tr: "0,3 mm'lik yaklaşık 300 katman", sr: "Oko 300 slojeva od 0,3 mm" },
    alt: { en: "The mug pulled apart into its thin printed layers, floating in a stack on violet.", tr: "Kupa ince baskı katmanlarına ayrılmış, mor fonda üst üste havada duruyor.", sr: "Šolja rastavljena na tanke odštampane slojeve koji lebde jedan iznad drugog na ljubičastoj pozadini." },
  },
  {
    image: tabla,
    title: { en: "Printed at the centre", tr: "Merkezde basılır", sr: "Štampa se u centru" },
    note: { en: "On a low-cost desktop printer", tr: "Düşük maliyetli bir masaüstü yazıcıda", sr: "Na jeftinom stonom štampaču" },
    alt: { en: "The teal mug on a 3D printer's bed just after printing, the print head lifted above it.", tr: "Baskıdan hemen sonra 3D yazıcının tablasında turkuaz kupa, baskı kafası üstünde yükselmiş.", sr: "Tirkizna šolja na podlozi 3D štampača odmah posle štampe, glava za štampu podignuta iznad nje." },
  },
  {
    image: renkler,
    title: { en: "With the filament at hand", tr: "Eldeki filamentle", sr: "Filamentom koji je pri ruci" },
    note: { en: "The colour is up to the centre", tr: "Renk merkezin seçimi", sr: "Boju bira centar" },
    alt: { en: "The printed mug stacked in teal, violet, yellow, white and coral.", tr: "Turkuaz, mor, sarı, beyaz ve mercan renklerinde üst üste konmuş baskı kupalar.", sr: "Odštampane šolje složene jedna na drugu, u tirkiznoj, ljubičastoj, žutoj, beloj i koralnoj boji." },
  },
  {
    image: makro,
    title: { en: "Checked layer by layer", tr: "Katman katman kontrol", sr: "Provereno sloj po sloj" },
    note: { en: "Testing and quality steps in the guide", tr: "Test ve kalite adımları rehberde", sr: "Koraci testiranja i kontrole kvaliteta u vodiču" },
    alt: { en: "Close-up of the mug's wall: fine horizontal layer lines catching warm light.", tr: "Kupa duvarının yakın çekimi: sıcak ışığı yakalayan ince yatay katman çizgileri.", sr: "Krupni plan zida šolje: fine horizontalne linije slojeva hvataju toplu svetlost." },
  },
  {
    image: malzeme,
    title: { en: "Greener materials", tr: "Daha yeşil malzemeler", sr: "Zeleniji materijali" },
    note: { en: "Biodegradable and recycled filaments are being tried", tr: "Biyobozunur ve geri dönüştürülmüş filamentler deneniyor", sr: "Isprobavaju se biorazgradivi i reciklirani filamenti" },
    alt: { en: "The teal mug beside a spool of teal filament on a cream table with leaf shadows.", tr: "Yaprak gölgeli krem bir masada, turkuaz filament makarasının yanında turkuaz kupa.", sr: "Tirkizna šolja pored kalema tirkiznog filamenta, na stolu krem boje sa senkama lišća." },
  },
  {
    image: tarih,
    title: { en: "An old idea, shared again", tr: "Eski bir fikir, yeniden paylaşılıyor", sr: "Stara ideja, ponovo podeljena" },
    note: { en: "Troy c. 2500 BCE · Greece 6th c. BCE · Rome 1st c. CE · 2026", tr: "Truva MÖ 2500 · Yunan MÖ 6. yy · Roma MS 1. yy · 2026", sr: "Troja oko 2500. p. n. e. · Grčka 6. v. p. n. e. · Rim 1. v. n. e. · 2026." },
    alt: {
      en: "Four two-handled drinking vessels in a row on a museum plinth: a Bronze Age goblet from Troy, a Greek kantharos, a Roman glass cup and the teal printed mug.",
      tr: "Müze kaidesinde yan yana dört iki kulplu içki kabı: Truva'dan Tunç Çağı kadehi, Yunan kantharosu, Roma cam kabı ve turkuaz baskı kupa.",
      sr: "Četiri posude za piće sa dve drške u nizu na muzejskom postolju: pehar iz bronzanog doba iz Troje, grčki kantaros, rimska staklena čaša i tirkizna odštampana šolja.",
    },
  },
];
