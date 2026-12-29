import type { FreeDhikr } from './model';

/**
 * Genel zikirmatiğin hazır (preset) listesi. Statik veridir; sunucu/API yoktur.
 * Esma isimleri standart 99'lu listedir; anlamları uydurulmadığı için esmalarda
 * meaningTr bilinçli olarak boş bırakılmıştır.
 */
const p = (
  id: string,
  category: FreeDhikr['category'],
  textTr: string,
  target: number,
  meaningTr?: string,
): FreeDhikr => ({ id: `preset:${id}`, category, textTr, target, meaningTr, source: 'preset' });

export const PRESET_DHIKRS: FreeDhikr[] = [
  // Popüler zikirler
  p('subhanallah', 'zikir', 'SÜBHANALLAH', 33, 'Allah her türlü eksiklikten uzaktır.'),
  p('elhamdulillah', 'zikir', 'ELHAMDÜLİLLAH', 33, 'Hamd Allah’a aittir.'),
  p('allahu-ekber', 'zikir', 'ALLAHU EKBER', 33, 'Allah her şeyden daha büyüktür.'),
  p('subhanallahi-ve-bihamdihi', 'zikir', 'SÜBHANALLAHİ VE BİHAMDIHİ', 100, 'Allah’ı hamdiyle tesbih ederim.'),
  p('la-havle', 'zikir', 'LA HAVLE VELA KUVVETE İLLA BİLLAH', 100, 'Güç ve kuvvet yalnızca Allah’a aittir.'),
  p('estagfirullah', 'zikir', 'ESTAĞFİRULLAH', 100, 'Allah’tan bağışlanma dilerim.'),
  p('salavat', 'zikir', 'ALLAHÜMME SALLİ ALA MUHAMMED', 100, 'Allah’ım, Muhammed’e salât et.'),
  p('la-ilahe-illallah', 'zikir', 'LA İLAHE İLLALLAH', 100, 'Allah’tan başka ilâh yoktur.'),
  p('hasbunallah', 'zikir', 'HASBUNALLAHU VE Nİ’MEL VEKÎL', 100, 'Allah bize yeter, O ne güzel vekildir.'),
  // Dualar / sûreler
  p('ayetel-kursi', 'dua', 'AYETE’L KÜRSİ (Bakara 255)', 7, 'Kürsî ayeti: Allah’ın egemenliğini ve her şeyi kuşattığını anlatır.'),
  p('ihlas', 'dua', 'İHLÂS SÛRESİ', 11, 'Allah’ın birliğini ve benzersizliğini anlatır.'),
  p('felak', 'dua', 'FELAK SÛRESİ', 11, 'Yarattıklarının şerrinden Allah’a sığınma duası.'),
  p('nas', 'dua', 'NAS SÛRESİ', 11, 'İnsanların şerrinden Allah’a sığınma duası.'),
  p('rabbena-atina', 'dua', 'RABBENA ATİNA FİD-DÜNYA HASENETEN...', 11, 'Dünyada ve ahirette güzellik isteme duası (Bakara 201).'),
];

/** Standart Esmaül Hüsna sıralaması (99 isim). */
const ESMA_NAMES = [
  'Rahmân', 'Rahîm', 'Melik', 'Kuddûs', 'Selâm', 'Mü’min', 'Müheymin', 'Azîz', 'Cebbâr', 'Mütekebbir',
  'Hâlık', 'Bârî', 'Musavvir', 'Gaffâr', 'Kahhâr', 'Vehhâb', 'Rezzâk', 'Fettâh', 'Alîm', 'Kabız',
  'Bâsıt', 'Hafız', 'Râfi', 'Muiz', 'Müzil', 'Semî', 'Basîr', 'Hakem', 'Adl', 'Latîf',
  'Habîr', 'Halîm', 'Azîm', 'Gafûr', 'Şekûr', 'Aliyy', 'Kebîr', 'Hafîz', 'Mukît', 'Hasîb',
  'Celîl', 'Kerîm', 'Rakîb', 'Mücîb', 'Vâsi', 'Hakîm', 'Vedûd', 'Mecîd', 'Bâis', 'Şehîd',
  'Hak', 'Vekîl', 'Kaviyy', 'Metîn', 'Veliyy', 'Hamîd', 'Muhsî', 'Mübdî', 'Muîd', 'Muhyî',
  'Mümît', 'Hayy', 'Kayyûm', 'Vâcid', 'Mâcid', 'Vâhid', 'Ehad', 'Samed', 'Kādir', 'Muktedir',
  'Mukaddim', 'Muahhir', 'Evvel', 'Âhir', 'Zâhir', 'Batın', 'Vâlî', 'Müteâlî', 'Berr', 'Tevvâb',
  'Müntakim', 'Afuvv', 'Raûf', 'Mâlikü’l-Mülk', 'Zü’l-Celâli ve’l-İkrâm', 'Muksit', 'Câmi', 'Ganiyy', 'Muğnî', 'Mâni',
  'Dârr', 'Nâfi', 'Nûr', 'Hâdî', 'Bedî', 'Bâkî', 'Vâris', 'Reşîd', 'Sabûr',
];

export const ESMA_PRESETS: FreeDhikr[] = ESMA_NAMES.map((name, i) =>
  p(`esma-${i + 1}`, 'esma', `YÂ ${name.toLocaleUpperCase('tr-TR')}`, 99),
);
