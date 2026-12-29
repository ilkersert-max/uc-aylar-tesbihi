import type { FreeDhikr } from './model';
import { SURA_PRESETS } from './suraPresets';

/**
 * Genel zikirmatiğin hazır (preset) listesi. Statik veridir; sunucu/API yoktur.
 * Sûre içerikleri (okunuş + meal) src/data/suraPresets.ts icinde,
 * Quran.com API'deki Diyanet mealinden uretilmistir.
 * Esma anlamlari standart 99'lu listedeki kisa karsiliklardir.
 */
const p = (
  id: string,
  category: FreeDhikr['category'],
  textTr: string,
  target: number,
  meaningTr?: string,
  recitationTr?: string,
): FreeDhikr => ({ id: `preset:${id}`, category, textTr, target, meaningTr, recitationTr, source: 'preset' });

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
  p(
    'besmele',
    'dua',
    'BESMELE (Bismillahirrahmanirrahim)',
    7,
    'Rahmân ve Rahîm olan Allah’ın adıyla (başlarım).',
    'Bismillâhirrahmânirrahîm.',
  ),
  p('rabbena-atina', 'dua', 'RABBENA ATİNA FİD-DÜNYA HASENETEN...', 11, 'Dünyada ve ahirette güzellik isteme duası (Bakara 201).'),
  // Sûreler + Ayete'l Kürsi (Diyanet meali ve okunuşu suraPresets.ts'de)
  ...SURA_PRESETS,
];

/** Standart Esmaül Hüsna sıralaması (99 isim). */
const ESMA_NAMES = [
  'Rahmân', 'Rahîm', 'Melik', 'Kuddûs', 'Selâm', 'Mü’min', 'Müheymin', 'Azîz', 'Cebbâr', 'Mütekebbir',
  'Hâlık', 'Bârî', 'Musavvir', 'Gaffâr', 'Kahhâr', 'Vehhâb', 'Rezzâk', 'Fettâh', 'Alîm', 'Kabız',
  'Bâsıt', 'Hafıd', 'Râfi', 'Muiz', 'Müzil', 'Semî', 'Basîr', 'Hakem', 'Adl', 'Latîf',
  'Habîr', 'Halîm', 'Azîm', 'Gafûr', 'Şekûr', 'Aliyy', 'Kebîr', 'Hafîz', 'Mukît', 'Hasîb',
  'Celîl', 'Kerîm', 'Rakîb', 'Mücîb', 'Vâsi', 'Hakîm', 'Vedûd', 'Mecîd', 'Bâis', 'Şehîd',
  'Hak', 'Vekîl', 'Kaviyy', 'Metîn', 'Veliyy', 'Hamîd', 'Muhsî', 'Mübdî', 'Muîd', 'Muhyî',
  'Mümît', 'Hayy', 'Kayyûm', 'Vâcid', 'Mâcid', 'Vâhid', 'Ehad', 'Samed', 'Kādir', 'Muktedir',
  'Mukaddim', 'Muahhir', 'Evvel', 'Âhir', 'Zâhir', 'Batın', 'Vâlî', 'Müteâlî', 'Berr', 'Tevvâb',
  'Müntakim', 'Afuvv', 'Raûf', 'Mâlikü’l-Mülk', 'Zü’l-Celâli ve’l-İkrâm', 'Muksit', 'Câmi', 'Ganiyy', 'Muğnî', 'Mâni',
  'Dârr', 'Nâfi', 'Nûr', 'Hâdî', 'Bedî', 'Bâkî', 'Vâris', 'Reşîd', 'Sabûr',
];

/** ESMA_NAMES ile ayni sirada, kisa anlam karsiliklari (99). */
const ESMA_MEANINGS = [
  'Her şeyi sonsuz merhametiyle kuşatan', 'Merhameti sonsuz, bağışlayıcı', 'Mülkün sahibi, hükümdar',
  'Her türlü eksiklikten uzak, kutlu', 'Esenliğin kaynağı, selamet veren', 'Güven veren, emniyet bahşeden',
  'Gözetip koruyan, her şeye hâkim', 'İzzet ve gücün sahibi, yenilmez', 'Dilediğini yaptıran, mutlak güç sahibi',
  'Büyüklük yalnızca O’na aittir', 'Yaratan', 'Kusursuzca yaratan', 'Her şeye şekil ve suret veren',
  'Günahları çok bağışlayan', 'Her şeye üstün gelen', 'Karşılıksız bol bol veren', 'Rızık veren',
  'Her türlü kapıyı açan, hükmeden', 'Her şeyi bilen', 'Dilediğinin rızkını daraltan',
  'Dilediğinin rızkını genişleten', 'Alçaltan', 'Yükselten', 'İzzet veren', 'Zelil eden',
  'Her şeyi işiten', 'Her şeyi gören', 'Hüküm veren, adalet sahibi', 'Adaleti tam olan',
  'Lütufkâr, her şeyden haberdar', 'Her şeyden haberdar', 'Yumuşak davranan, acele etmeyen',
  'Azamet ve büyüklük sahibi', 'Affedici, günahları bağışlayan', 'Az amele çok karşılık veren',
  'Yüce, her şeyden üstün', 'Büyük, ulu', 'Koruyan, her şeyi hıfzeden', 'Rızıkları hazırlayan',
  'Hesap görücü, herkese yeterli', 'Celal ve azamet sahibi', 'Kerem sahibi, bol lütufkâr',
  'Gözetleyen, her şeyi denetleyen', 'Dualara icabet eden', 'Kapsayıcı, geniş', 'Hikmet sahibi',
  'Seven ve sevilen', 'Şan ve şeref sahibi', 'Öldükten sonra diriltip gönderen', 'Her şeye şahit olan',
  'Varlığı gerçek olan', 'Güvenilip dayanılan vekil', 'Kudreti tam, güçlü', 'Sağlam, sarsılmaz güç sahibi',
  'Dost ve koruyucu', 'Övgüye layık, hamd olunan', 'Her şeyi sayıp kuşatan', 'Yaratmaya başlayan',
  'Yeniden diriltecek olan', 'Hayat veren', 'Öldüren, ölümü yaratan', 'Dirî, ebedî hayat sahibi',
  'Her şeyi ayakta tutan', 'Varlığı kendisiyle bulunan, zengin', 'Şanı çok yüce', 'Tek olan',
  'Eşsiz bir olan', 'Her şeyin kendisine muhtaç olduğu, muhtaç olunmayan', 'Her şeye gücü yeten',
  'Tam iktidar sahibi', 'Öne geçiren', 'Geriye bırakan', 'Her şeyden önce var olan; başlangıcı olmayan',
  'Sonu olmayan, her şeyden sonra kalan', 'Varlığı her şeyde görünen, açık', 'Her şeyin iç yüzünü bilen, gizli',
  'Kâinatı yöneten', 'Yücelerin yücesi', 'İyiliği ve ihsanı bol olan', 'Tövbeleri çok kabul eden',
  'Zalimleri cezalandıran', 'Affı bol, günahları silen', 'Çok şefkatli, merhametli', 'Mülkün sahibi',
  'Celal ve ikram sahibi', 'Adaletle hükmeden', 'Toplayan, bir araya getiren', 'Hiçbir şeye muhtaç olmayan zengin',
  'İhtiyaç gideren, zengin eden', 'Dilediğine engel olan', 'Zararları ve darlığı yaratan', 'Fayda veren',
  'Nur, aydınlığın kaynağı', 'Hidayet veren, doğru yolu gösteren', 'Eşsiz ve örneksiz yaratan',
  'Varlığı sürekli olan, ebedî kalan', 'Her şeyin sonunda vârisi olacak olan', 'Doğru yolu gösteren, hikmetle yöneten',
  'Çok sabırlı, aceleci olmayan',
];

export const ESMA_PRESETS: FreeDhikr[] = ESMA_NAMES.map((name, i) =>
  p(`esma-${i + 1}`, 'esma', `YÂ ${name.toLocaleUpperCase('tr-TR')}`, 99, ESMA_MEANINGS[i]),
);
