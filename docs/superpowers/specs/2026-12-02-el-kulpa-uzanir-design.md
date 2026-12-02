# "Az önce basıldı": el kupanın kulpuna uzanır

## Neden

Şu anki el (el kiti, bilekte biter) kupaya göre çok büyük: boyu 31 cm, kupa 8,4 cm geniş, 9 cm yüksek. Bilek kesiği ekran dışında kalsın diye büyütülmüş. Kupayı da kameranın tarafından, önüne geçerek tutuyor, kupanın yüzünü ve logosunu kapatıyor. Kullanıcı hem boyuttan hem duruştan memnun değil.

## Hedefler

- El gerçek boyda (yaklaşık 19 cm, bilekten orta parmak ucuna). Kupa bir avuç genişliğinde okunur.
- Ziyaretçinin kendi eli gibi: sağ alt köşeden gelir, sırtı kameraya dönük. Parmaklar sağdaki kulpu kavrar, başparmak kulpun üstüne oturur.
- Kupanın önü ve logosu açıkta kalır.
- Bilek kesiği hiçbir ekranda (1600×900, 390×844) görünmez. Bunu el büyütülerek değil, elin köşeden çapraz gelmesiyle sağlıyoruz.

## Hedef olmayanlar

- Ön kol veya ikinci el eklemek.
- Sahnenin zamanlamasını, yazıyı veya kenar parlamasını değiştirmek.

## Kaçınılacaklar

- Elin kupanın önünü veya logosunu kapatması.
- Parmakların kulbun veya kupanın içine girmesi.
- Elin yine kupadan büyük görünmesi.

## Yaklaşımlar

1. **Ziyaretçinin eli kulpa uzanır (seçilen).** El kiti birinci şahıs bakış için yapılmış (derisi elin sırt tarafında), bu yüzden sınırına takılmadan çalışır. Sabit karenin alt metni de "bir el kulpuna uzanıyor" diyor.
2. **Mevcut poz, el küçültülerek.** Bilek kesiği görünür hale gelir. El hâlâ kupanın önünü kapatır. Elendi.
3. **El olmadan, fareyle dokunma.** Kullanıcı bunu istemedi, sorun elin duruşu ve boyuydu. Elendi.

## Tasarım

- `hand.ts`: `SIZE` 31'den yaklaşık 19'a iner. `PLACE` yeniden kurulur: el sağdaki kulba (mug-local +x, `MUG_RADIUS + LOOP.out` civarı, kulpun orta yüksekliği) oturur. El kameraya göre sağ alttan çapraz gelir. Kıvrılma ve açılma değerleri kulpu kavrayacak şekilde ayarlanır: `OPEN` açık, `HOLD` kulpun içine kapanmış. Başparmağın ayrı kontrolü yok; ne kadar kıvrılacağını sahneye bakarak seçiyorum.
- Hareket: `reach` ile el sağ alt yönden (bugünkü gibi düz aşağıdan değil) yaklaşır, `grip` ile parmaklar kapanır. Tutulduğu sürece kupa elin tarafına birkaç derece yatar (`grip` ile). Kupanın dönüşüne eklenir, el kupanın çocuğu olduğu için onunla birlikte döner.
- Kulp tipleri: halka kulplarda (`double`, `single`) parmaklar halkanın içinden geçer. T tutamakta (`tgrip`) dikey çubuğu yumruk gibi kavrar. Gerekirse `loadHand` kulp tipini alır ve oturma noktasını ona göre seçer.
- Kamera: `HELD_BACK` (ön kolu sığdırmak için geri çekilme) ve `HELD_RISE`/`HELD_AIM_*` yeniden seçilir. Kupa ortanın biraz altında, başlık üstte, el sağ alt köşeden girer.
- Parmakların fareye tepkisi ve kenar parlaması aynı kalır.
- Sabit kareler ve tr/en alt metinleri yeni duruşa göre güncellenir.

## Doğrulama

Masaüstü 1600×900 ve telefon 390×844 ekranlarında, üç kulp tipiyle "reveal" anının görüntüleri alınır. Kontrol listesi: bilek görünmüyor, logo açık, parmaklar kulbun içine girmiyor, el kupadan büyük görünmüyor. `npm test`, `npx tsc --noEmit`, `npm run check:budget` temiz.

## Uygulayana bırakılanlar

Tam açı, kıvrılma ve yatma değerleri. Bunlar ekrana bakılarak seçilir.
