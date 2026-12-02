# El kulpa uzanır: uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** "Az önce basıldı" anında el gerçek boyda (≈19 cm), sağ alt köşeden gelip kupanın sağ kulpunu kavrar; kupanın önü ve logosu açık kalır, bilek kesiği görünmez.

**Architecture:** Kulbun tutulacak noktası `mugShapes.ts`'de saf bir fonksiyon (test edilir). `hand.ts` bu noktaya oturan, köşeden çapraz gelen eli kurar ve kulp değişince yeniden oturur. `runScene.ts` kulp tipini ele iletir, tutulurken kupayı biraz yatırır ve kamera sabitlerini yeniden seçer. Açı ve kıvrılma değerleri ekrana bakarak seçilir.

**Tech Stack:** three.js r178, TypeScript, node:test, Next (statik).

**Spec:** `docs/superpowers/specs/2026-12-02-el-kulpa-uzanir-design.md`

## Global Constraints

- El boyu ≈19 cm (`SIZE`), 31 değil.
- Görsel kontrol: masaüstü 1600×900 ve telefon 390×844, kulp tipleri `double`, `single`, `tgrip`.
- Zamanlama (`revealMotion`), giant type ve kenar parlaması değişmez.
- Yeni metin tr + en olarak `src/i18n/` içinde.
- `npm test`, `npx tsc --noEmit`, `npm run check:budget` temiz.
- Commit'lerde AI imzası / Co-Authored-By yok. Push yok.

## Review Focus

1. Slicer'da kulp tipi reveal anında değiştirilirse el yeni kulpa geçmeli, eski kulbun yerinde havada kalmamalı.
2. Telefon ekranında (dar, kamera daha uzakta) bilek kesiği alt kenardan girmemeli.
3. Sabit kare (frozen) modunda el ilk karede doğrudan tutma pozunda olmalı (yayla gelmemeli).
4. Reduced motion: sabit kare gösterilir, yeni stil oraya da yansımalı (sabit kareler yeniden üretilir).
5. Parmakların fareye tepkisi kulptaki parmakları kulbun içinden geçirmemeli (LIFT değeri kulpta küçültülebilir).

---

### Task 1: Kulbun tutulacak noktası

**Files:**
- Modify: `src/scene/mugShapes.ts`
- Test: `src/scene/mugShapes.test.ts`

**Interfaces:**
- Produces: `handleGrip(id: MugShapeId): { x: number; y: number }`, mug-local cm (x: eksenden +x yönünde uzaklık, y: tabandan yükseklik). Halka kulplarda halkanın dış yayının tepesi (`MUG_RADIUS + LOOP.out`, `LOOP.middle`). T tutamakta dikey çubuğun ortası (`MUG_RADIUS + 3.6`, 4.5).

- [ ] **Step 1: Failing test**

```ts
test("the hand grips each handle on the right, within its reach and the mug's height", () => {
  for (const id of MUG_SHAPES) {
    const { x, y } = handleGrip(id);
    assert.ok(SHAPES[id].sides.includes(1));
    assert.ok(x > MUG_RADIUS + 1 && x <= SHAPES[id].reach, `${id} x`);
    assert.ok(y > 1 && y < LAYERS * LAYER_HEIGHT - 1, `${id} y`);
  }
  assert.deepEqual(handleGrip("double"), handleGrip("single"));
});
```

- [ ] **Step 2:** `npm test`: FAIL (`handleGrip` yok).
- [ ] **Step 3:** `handleGrip` fonksiyonunu `mugShapes.ts`'de yaz.
- [ ] **Step 4:** `npm test`: PASS.
- [ ] **Step 5:** Commit: "Name the point on each handle where a hand takes hold of it"

### Task 2: Gerçek boyda, kulpu kavrayan el

**Files:**
- Modify: `src/scene/hand.ts`, `src/scene/runScene.ts` (el yükleme, `setShape`, `hand.update` çağrısı, `HELD_*` sabitleri, kupanın yatması)

**Interfaces:**
- Consumes: `handleGrip(id)`.
- Produces: `Hand.setHandle(id: MugShapeId): void`. `loadHand()` imzası aynı kalır. `runScene` başlangıçta ve `setShape` içinde `hand?.setHandle(id)` çağırır.

- [ ] **Step 1:** `hand.ts`: `SIZE = 19`. `PLACE`'i yeniden kur: elin sırtı kameraya (+z) dönük, parmaklar sola (kulba) doğru, bilek sağ altta. `on` artık `handleGrip`'ten gelir (`setHandle` ile güncellenir). `OPEN`/`HOLD`/`SPREAD_*` kulbu kavrayacak şekilde: halka kulplarda işaret ve orta parmak halkanın içinden, T tutamakta dört parmak çubuğun çevresinde. Başlık yorumunu yeni duruşa göre yaz.
- [ ] **Step 2:** `reach` hareketi: el düz aşağıdan değil, sağ alttan çapraz gelir (`AWAY` vektöre dönüşür, ör. (+x, −y, +z) yönünde). Kitin bir ön kolu yok, bu yüzden ekran dışından gelmesi gerekiyor.
- [ ] **Step 3:** `runScene.ts`: `grip` boyunca kupa `job.object.rotation.z` ile elin tarafına birkaç derece (≈4°) yatar, `reach` bitince geri döner. `HELD_BACK` küçülür (ön kol yok). `HELD_RISE`/`HELD_AIM_*` değerleri kupa ortanın biraz altında, başlık üstte olacak şekilde seçilir. `LIFT` kulpta parmakların kulbun içinden geçmesine izin vermeyecek kadar küçültülür.
- [ ] **Step 4:** Görsel kontrol: `npm run dev`, reveal'in tutma anı (`grip ≈ 1`), 1600×900 ve 390×844, üç kulp tipi. Liste: bilek görünmüyor, logo açık, parmaklar kulbun veya kupanın içine girmiyor, el kupadan büyük görünmüyor. Ayrıca reveal sırasında kulp tipi değiştirilince el yeni kulba geçmeli.
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit`: temiz.
- [ ] **Step 6:** Commit: "Bring the hand in at life size from the bottom right corner to take the mug by its right handle"

### Task 3: Sabit kareler, alt metin, changelog

**Files:**
- Modify: `src/assets/story/dark-*.webp` (yeniden üretilir), `src/i18n/tr.ts:153`, `src/i18n/en.ts:151`, `CHANGELOG.md`

- [ ] **Step 1:** Alt metin: "…arkasında “Az önce basıldı” yazısı parlıyor, sağ alttan uzanan bir el sağ kulpunu kavrıyor." / "…with the words “Just printed” glowing behind it, as a hand reaching in from the bottom right takes it by its right handle."
- [ ] **Step 2:** `npm run build`, sonra `node scripts/render-stills.mjs`. Reveal karesine bak, Task 2'deki listeyle kontrol et.
- [ ] **Step 3:** `CHANGELOG.md`'ye 2026-12-02 girdisi (mevcut düz anlatım üslubunda).
- [ ] **Step 4:** `npm test`, `npm run check:budget`: temiz.
- [ ] **Step 5:** Commit: "Render the story's still frames again with the hand on the handle"
