// Cijene, površine i statusi prepisani iz prezentacije "Pineta i Maslina". Ovdje se mijenjaju.
const PONUDA = {
  pineta: {
    ime: 'Pineta', mjesto: 'Štinjan, Pula', m2: 3750, inv: 'M.I. Zgrade j.d.o.o.',
    opis: 'Dvije poluugrađene zgrade na zajedničkoj međi: Jug (k.č. 202/20, 4 stana) i Sjever (k.č. 202/12, 3 stana). Početak gradnje 3/2027, završetak 2/2028, uporabna dozvola 5/2028.',
    stanovi: [
      { id: 'J1', ime: 'Jug · Stan 1', et: 'Prizemlje', m: 33.5, park: 1, stan: 135000, boja: '#2f9e8f', fh: 28.1 },
      { id: 'J2', ime: 'Jug · Stan 2', et: 'Prizemlje', m: 33.5, park: 1, stan: 135000, boja: '#e0922f', fh: 28.1 },
      { id: 'J3', ime: 'Jug · Stan 3', et: '1. kat, balkon', m: 34.4, park: 1, stan: 135843.75, vrt: ['Krovna terasa 38,3 m²', 35906.25], dod: 'krovna terasa 38,3 m²', prodan: 1 },
      { id: 'J4', ime: 'Jug · Stan 4', et: '1. kat, balkon', m: 34.4, park: 1, stan: 135843.75, vrt: ['Krovna terasa 38,3 m²', 35906.25], dod: 'krovna terasa 38,3 m²', nap: 'Pretpostavka: uz stan na 1. katu obavezno ide i krovna terasa iznad njega. Tako je i u glavnom projektu. Prodajna stranica terasu vodi zasebno, pa to potvrditi s investitorom.', fh: 28.1 },
      { id: 'S1', ime: 'Sjever · Stan 1', et: 'Prizemlje', m: 43, park: 1, stan: 165750, vrt: ['Vrt 74,7 m²', 28012.5], dod: 'vrt 74,7 m²', boja: '#4f9a3c', fh: 34.4 },
      { id: 'S2', ime: 'Sjever · Stan 2', et: '1. kat', m: 43, park: 1, stan: 165750, boja: '#b255a8', fh: 34.4 },
      { id: 'S3', ime: 'Sjever · Stan 3', et: '2. kat', m: 43, park: 1, stan: 165750, boja: '#d2553b', fh: 34.4 }],
    terase: [],
    ekstre: [['Druga klima u spavaćoj sobi', 1350], ['Bojler 200 L', null], ['Pametna struja', null], ['Punjač za električni auto', null], ['Alarmni sustav', null]],
    oprema: { J: [['Dnevni i spavaća', 'parket, žbuka i boja'], ['Kupaonica', 'keramika na podu, pločice na zidu do stropa, el. radijator ljestve'], ['Terase i balkoni', 'kamene protuklizne ploče'], ['Unutarnja vrata', 'drvena, puno krilo, mat aluminijske kvake'], ['Grijanje', 'podno vodeno u svim prostorijama, dizalica topline. Prodajna stranica podno grijanje u cijelom stanu nudi kao ekstru, pa provjeriti što se stvarno ugrađuje.'], ['Hlađenje', 'multi split klima']], S: [['Dnevni i spavaća', 'parket, žbuka i boja'], ['Kupaonica', 'keramika na podu, pločice na zidu do stropa, el. radijator ljestve'], ['Terase i balkoni', 'kamene protuklizne ploče'], ['Unutarnja vrata', 'drvena, puno krilo, mat aluminijske kvake'], ['Grijanje i hlađenje', 'multi split klima'], ['Topla voda', 'dizalica topline. Prodajna stranica navodi bojler 120 L, pa provjeriti.']] },
    izvor: 'Zgrade su modelirane po glavnim projektima OK-1031/25 (Jug) i OK-1030/25 (Sjever), Arhitektonski studio Plus, 11/2025: zidovi, otvori, visine, stubišta, čestice, parking, ogradni zidovi, zelenilo i strane svijeta. Cijene i statusi su s prodajne stranice. Orijentacijsko je:',
    pretp: ['Visine terena oko čestica (iz geodetskih kota). Dvorišta su pojednostavljena u ravne plohe.', 'Brojevi PM 1–7. Projekt crta položaj mjesta, ali ih ne numerira i ne dodjeljuje stanovima.', 'Namještaj. Položaj prati tlocrt projekta, a kauč, TV i ormari su veći nego u projektu. Boje, automobili, bilje i ograde su prikaz.', 'Krovne terase: pretpostavljeno je da svaka ide obavezno uz stan na 1. katu ispod nje i da je uz prodani Stan 3 prodana terasa iznad njega. Prodajna stranica kao prodanu navodi lijevu, a u projektu je Stan 3 desno.', 'Granica vrta uz Sjever, Stan 1. Projekt crta zelenu površinu, ali ne i granicu vrta od 74,7 m².'],
  },
  maslina: {
    ime: 'Maslina', mjesto: 'Banjole, Medulin', m2: 4160, inv: 'Volme stanogradnja j.d.o.o.',
    opis: 'Zgrada P+2, gabarit 13,85 × 10,45 m, k.č. 851/247 k.o. Pomer. Tri stana s po tri spavaće sobe i dva parkirna mjesta. Rokovi gradnje još nisu objavljeni.',
    stanovi: [
      { id: 'M1', ime: 'Stan 1', et: 'Prizemlje', m: 107.1, park: 2, stan: 466336, vrt: ['Vrt 167,3 m²', 69596.8], dod: 'vrt 167,3 m²', boja: '#4f9a3c' },
      { id: 'M2', ime: 'Stan 2', et: '1. i 2. kat, lođa', m: 119.43, park: 2, stan: 517628.8, boja: '#3f7fd0' },
      { id: 'M3', ime: 'Stan 3', et: '1. i 2. kat, balkon', m: 97.6, park: 2, stan: 426816, boja: '#e0922f' }],
    terase: [], ekstre: [['Podno grijanje', null], ['Dodatna klima', null], ['Pametna struja', null], ['Punjač za električni auto', null], ['Alarmni sustav', null]],
    pretp: ['Raspored 6 parkirnih mjesta, ceste i prilaza. Stranica nema situaciju, samo broj i veličinu mjesta.', 'Granica čestice i točan oblik vrta. Oblik prati tlocrt prizemlja, proširen na iskazanih 167,3 m².', 'Orijentacija prema stranama svijeta i visina etaže 2,90 m.', 'Položaj i veličina prozora i vrata, tijek stubišta i izgled pročelja.'],
  },
};
