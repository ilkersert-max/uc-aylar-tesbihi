import type { Dhikr } from './model';

const ALL = ['recep', 'saban', 'ramazan'] as const;

/**
 * TASLAK icerik: yaygin temel zikirler ornek olarak konuldu.
 * Kullanicinin verecegi kesin listeler, hedef sayilar ve ay dagilimi gelince
 * bu dosya onunla degisecek. Dini kesinlik iddiasi tasimaz.
 */
export const DHIKRS: Dhikr[] = [
  {
    id: 'subhanallah',
    months: [...ALL],
    arabic: 'سُبْحَانَ ٱللَّٰهِ',
    transliteration: 'Sübhanallah',
    meaningTr: 'Allah noksan sıfatlardan münezzehtir',
    defaultTarget: 100,
  },
  {
    id: 'elhamdulillah',
    months: [...ALL],
    arabic: 'ٱلْحَمْدُ لِلَّٰهِ',
    transliteration: 'Elhamdülillah',
    meaningTr: 'Hamd Allah’a mahsustur',
    defaultTarget: 100,
  },
  {
    id: 'allahu-ekber',
    months: [...ALL],
    arabic: 'ٱللَّٰهُ أَكْبَرُ',
    transliteration: 'Allahu Ekber',
    meaningTr: 'Allah en büyüktür',
    defaultTarget: 100,
  },
  {
    id: 'la-ilahe-illallah',
    months: [...ALL],
    arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ',
    transliteration: 'La ilahe illallah',
    meaningTr: 'Allah’tan başka ilah yoktur',
    defaultTarget: 100,
  },
  {
    id: 'estaghfirullah',
    months: [...ALL],
    arabic: 'أَسْتَغْفِرُ ٱللَّٰهَ',
    transliteration: 'Estağfirullah',
    meaningTr: 'Allah’tan bağışlanma dilerim',
    defaultTarget: 100,
  },
  {
    id: 'salavat',
    months: [...ALL],
    arabic: 'ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    transliteration: 'Allahümme salli ala Muhammed',
    meaningTr: 'Allah’ım, Muhammed’e salat eyle',
    defaultTarget: 100,
  },
];
