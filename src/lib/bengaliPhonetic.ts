import type { PhoneticCandidate } from '../types';

/**
 * Curated high-frequency Bangladeshi Bengali phonetic lexicon.
 * Gives instant (<1ms) Google Input Tools-style ranked 1-5 candidates even offline.
 */
const BENGALI_LEXICON: Record<string, string[]> = {
  // Pronouns & core conversational words
  amar: ['আমার', 'অমর', 'আমর', 'আমারই'],
  ami: ['আমি', 'আমিই', 'আমী', 'অমি'],
  amra: ['আমরা', 'আমরাও', 'আমরাই'],
  amader: ['আমাদের', 'আমাদেরই'],
  amake: ['আমাকে', 'আমাকেই'],
  tumi: ['তুমি', 'তুমিই', 'তুমী'],
  tomar: ['তোমার', 'তোমারই', 'তোমর'],
  tomake: ['তোমাকে', 'তোমাকেই'],
  tomra: ['তোমরা', 'তোমরাই'],
  tomader: ['তোমাদের', 'তোমাদেরই'],
  apni: ['আপনি', 'আপনিই', 'আপনিও'],
  apnar: ['আপনার', 'আপনারই'],
  apnake: ['আপনাকে', 'আপনাকেই'],
  apnara: ['আপনারা', 'আপনারাই'],
  tui: ['তুই', 'তুইই'],
  tor: ['তোর', 'তোরই'],
  se: ['সে', 'সেই', 'সেও'],
  she: ['সে', 'সেই', 'শে'],
  tar: ['তার', 'তাঁর', 'তারই', 'তাড়'],
  tara: ['তারা', 'তাঁরা', 'তাড়া'],
  tader: ['তাদের', 'তাঁদের'],
  take: ['তাকে', 'তাঁকে', 'থাকে'],
  tini: ['তিনি', 'তিনিই'],
  uni: ['উনি', 'উনিই'],
  onar: ['ওনার', 'ওনারই'],
  eta: ['এটা', 'এটাই', 'এতা'],
  eti: ['এটি', 'এটিই'],
  ota: ['ওটা', 'ওটাই'],
  ei: ['এই', 'এইতো'],
  oi: ['ওই', 'ঐ'],
  ekhane: ['এখানে', 'এখানেই'],
  okhane: ['ওখানে', 'ওখানেই'],
  sekhane: ['সেখানে', 'সেখানেই'],
  shekhane: ['সেখানে', 'সেখানেই'],
  ke: ['কে', 'কেউ'],
  keu: ['কেউ', 'কেউই'],
  kake: ['কাকে', 'কাকের'],
  kar: ['কার', 'কারো', 'কারও'],
  ki: ['কী', 'কি', 'কীভাবে'],
  kisu: ['কিছু', 'কিছুই', 'কিছুটা'],
  kichu: ['কিছু', 'কিছুই', 'কিছুটা'],
  keno: ['কেন', 'কেনো'],
  kemon: ['কেমন', 'কেমনে'],
  kotha: ['কথা', 'কোথা', 'কোথায়', 'কথাই'],
  kothay: ['কোথায়', 'কথায়', 'কোথাও'],
  kokhon: ['কখন', 'কখনো', 'কখনই'],
  kobe: ['কবে', 'কবেই'],
  kivabe: ['কীভাবে', 'কিভাবে'],
  kibhabe: ['কীভাবে', 'কিভাবে'],
  koto: ['কত', 'কতটা', 'কতো'],

  // Greetings, culture & Bangladesh geography
  bangla: ['বাংলা', 'বাঙলা', 'বাংলার', 'বাংলায়'],
  bangladesh: ['বাংলাদেশ', 'বাংলাদেশে', 'বাংলাদেশের', 'বাংলাদেশি'],
  bangladeshi: ['বাংলাদেশি', 'বাংলাদেশী'],
  bangali: ['বাঙালি', 'বাঙ্গালী', 'বাঙালির'],
  dhaka: ['ঢাকা', 'ঢাকায়', 'ঢাকার', 'ধাকা'],
  chattogram: ['চট্টগ্রাম', 'চট্টগ্রামে', 'চট্টগ্রামের'],
  chittagong: ['চট্টগ্রাম', 'চিটাগং'],
  sylhet: ['সিলেট', 'সিলেটে', 'সিলেটের'],
  rajshahi: ['রাজশাহী', 'রাজশাহীতে'],
  khulna: ['খুলনা', 'খুলনায়'],
  barishal: ['বরিশাল', 'বরিশালে'],
  rangpur: ['রংপুর', 'রংপুরে'],
  mymensingh: ['ময়মনসিংহ', 'ময়মনসিংহে'],
  comilla: ['কুমিল্লা', 'কুমিল্লায়'],
  cumilla: ['কুমিল্লা', 'কুমিল্লায়'],
  narayanganj: ['নারায়ণগঞ্জ', 'নারায়ণগঞ্জে'],
  gazipur: ['গাজীপুর', 'গাজীপুরে'],
  cox: ['কক্সবাজার', 'কক্স'],
  sundarban: ['সুন্দরবন', 'সুন্দরবনে'],
  padma: ['পদ্মা', 'পদ্মার', 'পদ্মায়'],
  meghna: ['মেঘনা', 'মেঘনার'],
  jamuna: ['যমুনা', 'যমুনার'],
  desh: ['দেশ', 'দেশে', 'দেশের', 'দেশি'],
  matribhasha: ['মাতৃভাষা', 'মাতৃভাষায়'],
  ekushe: ['একুশে', 'একুশের'],
  shadhinota: ['স্বাধীনতা', 'স্বাধীনতার'],
  bijoy: ['বিজয়', 'বিজয়ের'],
  boishakh: ['বৈশাখ', 'বৈশাখে', 'বৈশাখের'],
  shonar: ['সোনার', 'শোনার'],
  sonar: ['সোনার', 'শোনার'],
  assalamu: ['আসসালামু'],
  alaikum: ['আলাইকুম'],
  salam: ['সালাম', 'সালামের'],
  nomoshkar: ['নমস্কার'],
  adab: ['আদাব'],
  shuvo: ['শুভ', 'শুভকামনা', 'শুভেচ্ছা'],
  shuveccha: ['শুভেচ্ছা', 'শুভেচ্ছান্তে'],
  dhonnobad: ['ধন্যবাদ', 'ধন্যবাদান্তে'],
  allah: ['আল্লাহ', 'আল্লাহ্'],
  inshallah: ['ইনশাআল্লাহ', 'ইনশাল্লাহ'],
  mashallah: ['মাশাআল্লাহ'],
  alhamdulillah: ['আলহামদুলিল্লাহ'],
  eid: ['ঈদ', 'ঈদের', 'ঈদগাহ'],
  mubarak: ['মোবারক', 'মুবারক'],

  // Verbs & everyday grammar
  acho: ['আছো', 'আছ', 'আছোই'],
  aso: ['আছো', 'আছ', 'আসো'],
  achen: ['আছেন', 'আছেনই'],
  achi: ['আছি', 'আছিই'],
  asi: ['আছি', 'আসি'],
  ache: ['আছে', 'আছেই'],
  ase: ['আছে', 'আসে'],
  chilo: ['ছিল', 'ছিলো'],
  chilam: ['ছিলাম'],
  chile: ['ছিলে', 'ছিলেন'],
  chilen: ['ছিলেন'],
  hoy: ['হয়', 'হয়ে', 'হয়তো'],
  hobe: ['হবে', 'হবেই', 'হবেন'],
  hoye: ['হয়ে', 'হয়েছে', 'হয়েছিল'],
  hoyeche: ['হয়েছে', 'হয়েছেন'],
  hote: ['হতে', 'হতেই', 'হোটে'],
  hobar: ['হবার', 'হওয়ার'],
  kora: ['করা', 'কড়া', 'কোর'],
  kore: ['করে', 'করেছে', 'করেও'],
  kori: ['করি', 'কড়ি', 'করিই'],
  koro: ['করো', 'কর', 'করুন'],
  korun: ['করুন', 'করুণ'],
  korbo: ['করব', 'করবো'],
  korbe: ['করবে', 'করবেন'],
  korchi: ['করছি', 'করেছি'],
  korche: ['করছে', 'করেছে'],
  korchen: ['করছেন', 'করেছেন'],
  korechi: ['করেছি', 'করেছিলাম'],
  koreche: ['করেছে', 'করেছেন'],
  korte: ['করতে', 'করতেই'],
  korar: ['করার', 'করারই'],
  bola: ['বলা', 'বলার'],
  bolo: ['বলো', 'বল', 'বলুন'],
  bolun: ['বলুন'],
  boli: ['বলি', 'বলছি'],
  bole: ['বলে', 'বলেছে', 'বলেন'],
  bolbo: ['বলব', 'বলবো'],
  bolchi: ['বলছি', 'বলেছি'],
  bolechi: ['বলেছি', 'বলেছিলাম'],
  bolte: ['বলতে', 'বলতেই'],
  lekha: ['লেখা', 'লেখার', 'লেখালেখি'],
  likhi: ['লিখি', 'লিখছি', 'লিখেছি'],
  likhbo: ['লিখব', 'লিখবো'],
  likhchi: ['লিখছি', 'লিখেছি'],
  likhechi: ['লিখেছি', 'লিখেছিলাম'],
  likhte: ['লিখতে', 'লিখতেই'],
  lekho: ['লেখো', 'লিখো', 'লেখ'],
  likhun: ['লিখুন', 'লেখুন'],
  pora: ['পড়া', 'পরা', 'পোড়া'],
  pori: ['পড়ি', 'পরি', 'পরী'],
  porbo: ['পড়ব', 'পড়বো', 'পর্ব'],
  porchi: ['পড়ছি', 'পড়েছি'],
  porte: ['পড়তে', 'পরতে'],
  dekha: ['দেখা', 'দেখার', 'দেখাও'],
  dekhi: ['দেখি', 'দেখছি'],
  dekho: ['দেখো', 'দেখ', 'দেখুন'],
  dekhbo: ['দেখব', 'দেখবো'],
  dekhechi: ['দেখেছি', 'দেখেছিলাম'],
  dekhte: ['দেখতে', 'দেখতেই'],
  jana: ['জানা', 'জানার', 'জানাও'],
  jani: ['জানি', 'জানিই'],
  jano: ['জানো', 'জান', 'জানুন'],
  janina: ['জানি না', 'জানিনা'],
  jante: ['জানতে', 'জানতেই'],
  chai: ['চাই', 'চাইছি', 'চাইলে'],
  chao: ['চাও', 'চান'],
  chawa: ['চাওয়া', 'চাওয়ার'],
  pawa: ['পাওয়া', 'পাওয়ার'],
  pai: ['পাই', 'পাইনি'],
  pabo: ['পাব', 'পাবো'],
  peyechi: ['পেয়েছি', 'পেয়েছিলাম'],
  dewa: ['দেওয়া', 'দেওয়ার'],
  deo: ['দাও', 'দেও'],
  dao: ['দাও', 'দাওনা'],
  din: ['দিন', 'দীন', 'দিনে', 'দিনের'],
  dibo: ['দিব', 'দেবো', 'দিবো'],
  diyechi: ['দিয়েছি', 'দিয়েছিলাম'],
  newa: ['নেওয়া', 'নেওয়ার'],
  nao: ['নাও', 'নাওনা'],
  nin: ['নিন'],
  nibo: ['নিব', 'নেবো', 'নিবো'],
  jawa: ['যাওয়া', 'যাওয়ার'],
  jai: ['যাই', 'যাইনি'],
  jao: ['যাও', 'যান'],
  jabo: ['যাব', 'যাবো'],
  jacchi: ['যাচ্ছি', 'যাচ্ছে'],
  jete: ['যেতে', 'যেতেই'],
  giyechi: ['গিয়েছি', 'গিয়েছিলাম'],
  asha: ['আশা', 'আসা', 'আসার', 'আশার'],
  asho: ['আসো', 'এসো', 'আসুন'],
  esho: ['এসো', 'আসো'],
  asun: ['আসুন'],
  ashbo: ['আসব', 'আসবো'],
  aschi: ['আসছি', 'এসেছি'],
  eshechi: ['এসেছি', 'এসেছিলাম'],
  thaka: ['থাকা', 'থাকার'],
  thaki: ['থাকি', 'থাকছি'],
  thako: ['থাকো', 'থাক', 'থাকুন'],
  thakbo: ['থাকব', 'থাকবো'],
  thakbe: ['থাকবে', 'থাকবেন'],
  khawa: ['খাওয়া', 'খাওয়ার'],
  khai: ['খাই', 'খাইনি'],
  khao: ['খাও', 'খান'],
  khabo: ['খাব', 'খাবো'],
  kheyechi: ['খেয়েছি', 'খেয়েছিলাম'],
  parbo: ['পারব', 'পারবো'],
  pari: ['পারি', 'পাড়ি'],
  paro: ['পারো', 'পার', 'পারুন'],
  paren: ['পারেন'],
  pare: ['পারে', 'পাড়ে', 'পারেন'],
  lagbe: ['লাগবে', 'লাগবেই'],
  lage: ['লাগে', 'লাগেই'],
  lagche: ['লাগছে', 'লেগেছে'],
  bujhi: ['বুঝি', 'বুঝছি'],
  bujhechi: ['বুঝেছি', 'বুঝেছিলাম'],
  bujhte: ['বুঝতে', 'বুঝতেই'],
  shuni: ['শুনি', 'শুনছি'],
  shuno: ['শোনো', 'শুনো', 'শুনুন'],
  shunte: ['শুনতে', 'শুনতেই'],
  use: ['ব্যবহার', 'ইউজ'],
  bebohar: ['ব্যবহার', 'ব্যবহারের'],

  // Adjectives, emotions & connectors
  bhalo: ['ভালো', 'ভাল', 'ভালোই', 'ভালোবাসা'],
  valo: ['ভালো', 'ভাল', 'ভালোই', 'ভালোবাসা'],
  bhalobasha: ['ভালোবাসা', 'ভালবাসা', 'ভালোবাসার'],
  valobasha: ['ভালোবাসা', 'ভালবাসা', 'ভালোবাসার'],
  bhalobashi: ['ভালোবাসি', 'ভালবাসি'],
  valobashi: ['ভালোবাসি', 'ভালবাসি'],
  sundor: ['সুন্দর', 'সুন্দরী', 'সুন্দরভাবে'],
  shundor: ['সুন্দর', 'সুন্দরী', 'সুন্দরভাবে'],
  chomotkar: ['চমৎকার', 'চমৎকারভাবে'],
  oshadharon: ['অসাধারণ', 'অসাধারণভাবে'],
  khub: ['খুব', 'খুবই'],
  onek: ['অনেক', 'অনেকটা', 'অনেকেই'],
  shob: ['সব', 'সবাই', 'সবকিছু'],
  sob: ['সব', 'সবাই', 'সবকিছু'],
  shobai: ['সবাই', 'সবাইকে', 'সবার'],
  sobai: ['সবাই', 'সবাইকে', 'সবার'],
  shobkichu: ['সবকিছু', 'সবকিছুই'],
  ektu: ['একটু', 'একটুকু'],
  ekhon: ['এখন', 'এখনো', 'এখনই'],
  aj: ['আজ', 'আজকে', 'আজকের'],
  ajke: ['আজকে', 'আজকের'],
  kal: ['কাল', 'কালকে', 'কালো'],
  shokal: ['সকাল', 'সকালে', 'সকালের'],
  sokal: ['সকাল', 'সকালে', 'সকালের'],
  dupur: ['দুপুর', 'দুপুরে', 'দুপুরের'],
  bikel: ['বিকেল', 'বিকেলে', 'বিকেলের'],
  shondha: ['সন্ধ্যা', 'সন্ধ্যায়'],
  sondha: ['সন্ধ্যা', 'সন্ধ্যায়'],
  rat: ['রাত', 'রাতে', 'রাতের'],
  shomoy: ['সময়', 'সময়ে', 'সময়ের'],
  somoy: ['সময়', 'সময়ে', 'সময়ের'],
  shohoj: ['সহজ', 'সহজে', 'সহজেই'],
  sohoj: ['সহজ', 'সহজে', 'সহজেই'],
  kothin: ['কঠিন', 'কঠিনভাবে'],
  notun: ['নতুন', 'নতুনভাবে'],
  purono: ['পুরোনো', 'পুরনো'],
  puraton: ['পুরাতন', 'পুরোনো'],
  boro: ['বড়', 'বড়ো'],
  choto: ['ছোট', 'ছোট্ট'],
  beshi: ['বেশি', 'বেশী'],
  kom: ['কম', 'কমে'],
  shotti: ['সত্যি', 'সত্যিই'],
  sotti: ['সত্যি', 'সত্যিই'],
  mittha: ['মিথ্যা', 'মিথ্যে'],
  kintu: ['কিন্তু', 'কিন্তুু'],
  ebong: ['এবং'],
  ar: ['আর', 'আরও', 'আড়'],
  aro: ['আরও', 'আরো'],
  ba: ['বা', 'বাঁ'],
  na: ['না', 'নয়', 'নাকি'],
  noy: ['নয়', 'নয়টি'],
  ha: ['হ্যাঁ', 'হা'],
  hya: ['হ্যাঁ', 'হ্যা'],
  ji: ['জ্বী', 'জি', 'জী'],
  tobe: ['তবে', 'তবেই'],
  jodi: ['যদি', 'যদিও'],
  tahole: ['তাহলে', 'তাহলেই'],
  karon: ['কারণ', 'কারণে'],
  jonno: ['জন্য', 'জন্যে'],
  jonne: ['জন্যে', 'জন্য'],
  sathe: ['সাথে', 'সঙ্গে'],
  shathe: ['সাথে', 'সঙ্গে'],
  songe: ['সঙ্গে', 'সাথে'],
  theke: ['থেকে', 'থেকেই'],
  porjonto: ['পর্যন্ত'],
  moddhe: ['মধ্যে', 'মধ্যেই'],
  upore: ['উপরে', 'ওপরে'],
  niche: ['নিচে', 'নীচে'],
  samne: ['সামনে', 'সামনেই'],
  piche: ['পিছে', 'পিছনে'],

  // People, life, nature, tech & everyday nouns
  bondhu: ['বন্ধু', 'বন্ধুরা', 'বন্ধুত্ব'],
  manush: ['মানুষ', 'মানুষের', 'মানুষজন'],
  jibon: ['জীবন', 'জীবনে', 'জীবনের'],
  shopno: ['স্বপ্ন', 'স্বপ্নে', 'স্বপ্নের'],
  sopno: ['স্বপ্ন', 'স্বপ্নে', 'স্বপ্নের'],
  mon: ['মন', 'মনে', 'মনের'],
  mone: ['মনে', 'মনের'],
  hridoy: ['হৃদয়', 'হৃদয়ে', 'হৃদয়ের'],
  anondo: ['আনন্দ', 'আনন্দে', 'আনন্দিত'],
  kosto: ['কষ্ট', 'কষ্টে', 'কষ্টের'],
  koshto: ['কষ্ট', 'কষ্টে', 'কষ্টের'],
  hashi: ['হাসি', 'হাসির'],
  kanna: ['কান্না', 'কান্নার'],
  kaj: ['কাজ', 'কাজে', 'কাজের'],
  bari: ['বাড়ি', 'বাড়িতে', 'বাড়ির', 'বারি'],
  basha: ['বাসা', 'বাসায়', 'ভাষা'],
  bhasha: ['ভাষা', 'ভাষায়', 'ভাষার'],
  vasa: ['ভাষা', 'ভাসা', 'বাসা'],
  baba: ['বাবা', 'বাবার'],
  ma: ['মা', 'মায়ের', 'মাগো'],
  maa: ['মা', 'মায়ের'],
  bhai: ['ভাই', 'ভাইয়া', 'ভাইয়ের'],
  vai: ['ভাই', 'ভাইয়া'],
  bon: ['বোন', 'বন', 'বোনের'],
  apu: ['আপু', 'আপুর'],
  poribar: ['পরিবার', 'পরিবারের'],
  boi: ['বই', 'বইয়ে', 'বইয়ের'],
  khata: ['খাতা', 'খাতায়'],
  kolom: ['কলম', 'কলমের'],
  lekhoni: ['লেখনী', 'লেখনীতে'],
  chithi: ['চিঠি', 'চিঠিতে', 'চিঠির'],
  khobor: ['খবর', 'খবরের'],
  gaan: ['গান', 'গানের'],
  gan: ['গান', 'গানের'],
  kobita: ['কবিতা', 'কবিতার'],
  golpo: ['গল্প', 'গল্পের'],
  nodi: ['নদী', 'নদীর', 'নদীতে'],
  brishti: ['বৃষ্টি', 'বৃষ্টিতে', 'বৃষ্টির'],
  akash: ['আকাশ', 'আকাশে', 'আকাশের'],
  megh: ['মেঘ', 'মেঘলা', 'মেঘের'],
  chand: ['চাঁদ', 'চান্দ'],
  surjo: ['সূর্য', 'সূর্যের'],
  shurjo: ['সূর্য', 'সূর্যের'],
  ful: ['ফুল', 'ফুলে', 'ফুলের'],
  phul: ['ফুল', 'ফুলে', 'ফুলের'],
  pakhi: ['পাখি', 'পাখির'],
  gach: ['গাছ', 'গাছের'],
  khabar: ['খাবার', 'খাবারের'],
  pani: ['পানি', 'পানির', 'পাণি'],
  jol: ['জল', 'জলে', 'জলের'],
  cha: ['চা', 'চায়ের', 'চাই'],
  bhat: ['ভাত', 'ভাতের'],
  ilish: ['ইলিশ', 'ইলিশের'],
  mach: ['মাছ', 'মাছের'],
  mishti: ['মিষ্টি', 'মিষ্টির'],
  misti: ['মিষ্টি', 'মিষ্টির'],
  taka: ['টাকা', 'টাকার'],
  bazar: ['বাজার', 'বাজারে'],
  bajar: ['বাজার', 'বাজারে'],
  rasta: ['রাস্তা', 'রাস্তায়'],
  gari: ['গাড়ি', 'গাড়িতে'],
  rickshaw: ['রিকশা', 'রিকশায়'],
  shohor: ['শহর', 'শহরে', 'শহরের'],
  gram: ['গ্রাম', 'গ্রামে', 'গ্রামের'],
  laptop: ['ল্যাপটপ', 'ল্যাপটপে', 'ল্যাপটপের'],
  computer: ['কম্পিউটার', 'কম্পিউটারে'],
  software: ['সফটওয়্যার', 'সফটওয়্যারে'],
  internet: ['ইন্টারনেট', 'ইন্টারনেটে'],
  mobile: ['মোবাইল', 'মোবাইলে'],
  phone: ['ফোন', 'ফোনে'],
  email: ['ইমেইল', 'ইমেইলে'],
  office: ['অফিস', 'অফিসে'],
  school: ['স্কুল', 'স্কুলে'],
  college: ['কলেজ', 'কলেজে'],
  university: ['বিশ্ববিদ্যালয়', 'ইউনিভার্সিটি'],
  bisshobiddaloy: ['বিশ্ববিদ্যালয়', 'বিশ্ববিদ্যালয়ে'],
  shikkha: ['শিক্ষা', 'শিক্ষার'],
  shikkok: ['শিক্ষক', 'শিক্ষকের'],
  chatro: ['ছাত্র', 'ছাত্রছাত্রী'],
  porikkha: ['পরীক্ষা', 'পরীক্ষায়'],
  proshno: ['প্রশ্ন', 'প্রশ্নের'],
  uttor: ['উত্তর', 'উত্তরে'],
  shobdo: ['শব্দ', 'শব্দের', 'শব্দটি'],
  bakko: ['বাক্য', 'বাক্যের'],
  onubad: ['অনুবাদ', 'অনুবাদে'],

  // Numbers
  ek: ['এক', 'একটি', 'একটা'],
  ekta: ['একটা', 'একটি'],
  ekti: ['একটি', 'একটা'],
  dui: ['দুই', 'দুটি'],
  tin: ['তিন', 'তিনটি'],
  char: ['চার', 'চারটি'],
  pach: ['পাঁচ', 'পাঁচটি'],
  choy: ['ছয়', 'ছয়টি'],
  sat: ['সাত', 'সাতটি'],
  shat: ['সাত', 'সাতটি'],
  at: ['আট', 'আটটি'],
  dosh: ['দশ', 'দশটি'],
  shoto: ['শত', 'শতক'],
  hajar: ['হাজার', 'হাজারো'],
  lakh: ['লাখ', 'লক্ষ'],
  koti: ['কোটি', 'কোটির'],
};

const INDEPENDENT_VOWELS: Array<[string, string]> = [
  ['rri', 'ঋ'],
  ['aa', 'আ'],
  ['ii', 'ঈ'],
  ['ee', 'ঈ'],
  ['uu', 'ঊ'],
  ['oo', 'উ'],
  ['oi', 'ঐ'],
  ['ou', 'ঔ'],
  ['au', 'ঔ'],
  ['ai', 'ঐ'],
  ['a', 'অ'],
  ['i', 'ই'],
  ['u', 'উ'],
  ['e', 'এ'],
  ['o', 'ও'],
  ['A', 'আ'],
  ['I', 'ঈ'],
  ['U', 'ঊ'],
  ['O', 'ও'],
];

const VOWEL_KARS: Array<[string, string]> = [
  ['rri', 'ৃ'],
  ['aa', 'া'],
  ['ii', 'ী'],
  ['ee', 'ী'],
  ['uu', 'ূ'],
  ['oo', 'ু'],
  ['oi', 'ৈ'],
  ['ou', 'ৌ'],
  ['au', 'ৌ'],
  ['ai', 'ৈ'],
  ['a', 'া'],
  ['i', 'ি'],
  ['u', 'ু'],
  ['e', 'ে'],
  ['o', 'ো'],
  ['A', 'া'],
  ['I', 'ী'],
  ['U', 'ূ'],
  ['O', 'ো'],
];

const CONSONANTS: Array<[string, string]> = [
  ['ksh', 'ক্ষ'],
  ['chh', 'ছ'],
  ['ngg', 'ঙ্গ'],
  ['ngk', 'ঙ্ক'],
  ['ndh', 'ন্ধ'],
  ['shT', 'ষ্ট'],
  ['sth', 'স্থ'],
  ['str', 'স্ত্র'],
  ['shr', 'শ্র'],
  ['kh', 'খ'],
  ['gh', 'ঘ'],
  ['Ng', 'ঙ'],
  ['ng', 'ং'],
  ['ch', 'চ'],
  ['jh', 'ঝ'],
  ['NG', 'ঞ'],
  ['Th', 'ঠ'],
  ['Dh', 'ঢ'],
  ['th', 'থ'],
  ['dh', 'ধ'],
  ['ph', 'ফ'],
  ['bh', 'ভ'],
  ['sh', 'শ'],
  ['Rh', 'ঢ়'],
  ['t`', 'ৎ'],
  ['k', 'ক'],
  ['g', 'গ'],
  ['c', 'চ'],
  ['j', 'জ'],
  ['T', 'ট'],
  ['D', 'ড'],
  ['N', 'ণ'],
  ['t', 'ত'],
  ['d', 'দ'],
  ['n', 'ন'],
  ['p', 'প'],
  ['f', 'ফ'],
  ['b', 'ব'],
  ['v', 'ভ'],
  ['m', 'ম'],
  ['z', 'য'],
  ['r', 'র'],
  ['l', 'ল'],
  ['S', 'ষ'],
  ['s', 'স'],
  ['h', 'হ'],
  ['R', 'ড়'],
  ['y', 'য়'],
  ['w', 'ও'],
  ['q', 'ক'],
  ['x', 'ক্স'],
];

const NO_HASANTA_BEFORE = new Set(['ং', 'ঃ', 'ঁ', 'ৎ', 'য়', 'ও']);
const NO_HASANTA_AFTER = new Set(['ং', 'ঃ', 'ঁ', 'ৎ']);

interface RuleOptions {
  initialAAsAa?: boolean;
  oAsInherent?: boolean;
  tAsRetroflex?: boolean;
  sAsSh?: boolean;
  keepConjuncts?: boolean;
}

function transliterateByRules(input: string, opts: RuleOptions = {}): string {
  const {
    initialAAsAa = false,
    oAsInherent = true,
    tAsRetroflex = false,
    sAsSh = false,
    keepConjuncts = true,
  } = opts;

  let out = '';
  let i = 0;
  let lastType: 'none' | 'consonant' | 'vowel' | 'other' = 'none';

  while (i < input.length) {
    const ch = input[i];

    if (ch === '^') {
      out += 'ঁ';
      i += 1;
      lastType = 'other';
      continue;
    }
    if (ch === ':') {
      out += 'ঃ';
      i += 1;
      lastType = 'other';
      continue;
    }

    // Check vowels first
    const vowelList = lastType === 'consonant' ? VOWEL_KARS : INDEPENDENT_VOWELS;
    let matchedVowel: [string, string] | null = null;
    for (const entry of vowelList) {
      if (input.startsWith(entry[0], i)) {
        matchedVowel = entry;
        break;
      }
    }

    if (matchedVowel) {
      const [pat, bn] = matchedVowel;
      if (lastType === 'consonant') {
        // Handle inherent 'o' vs explicit 'ো'
        if (pat === 'o' && oAsInherent) {
          // If 'o' is at word end, keep ো for clearer pronunciation in many words unless inherent requested
          if (i + 1 === input.length) {
            out += 'ো';
          }
        } else {
          out += bn;
        }
      } else {
        if (i === 0 && pat === 'a' && initialAAsAa) {
          out += 'আ';
        } else {
          out += bn;
        }
      }
      i += pat.length;
      lastType = 'vowel';
      continue;
    }

    // Check consonants
    let matchedCons: [string, string] | null = null;
    for (const entry of CONSONANTS) {
      if (input.startsWith(entry[0], i)) {
        matchedCons = entry;
        break;
      }
    }

    if (matchedCons) {
      const [pat, rawBn] = matchedCons;
      let bn = rawBn;
      if (tAsRetroflex) {
        if (bn === 'ত') bn = 'ট';
        else if (bn === 'দ') bn = 'ড';
      }
      if (sAsSh && bn === 'স') {
        bn = 'শ';
      }

      if (
        lastType === 'consonant' &&
        keepConjuncts &&
        !NO_HASANTA_BEFORE.has(out.slice(-1)) &&
        !NO_HASANTA_AFTER.has(bn)
      ) {
        // Special y-phala when 'y' follows a consonant
        if (pat === 'y') {
          out += '্য';
        } else {
          out += '্' + bn;
        }
      } else {
        out += bn;
      }

      i += pat.length;
      lastType = NO_HASANTA_BEFORE.has(bn) ? 'other' : 'consonant';
      continue;
    }

    // Pass through punctuation or digits
    out += ch;
    i += 1;
    lastType = 'other';
  }

  return out;
}

/**
 * Generates up to 5 ranked Bengali phonetic candidates synchronously (<2ms)
 * for any Latin phonetic token like "amar", "bangladesh", "kemon", etc.
 */
export function getLocalPhoneticCandidates(rawToken: string): PhoneticCandidate[] {
  const token = rawToken.trim();
  if (!token) return [];

  const lower = token.toLowerCase();
  const seen = new Set<string>();
  const results: PhoneticCandidate[] = [];

  const add = (text: string, source: PhoneticCandidate['source']) => {
    const clean = text.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    results.push({ text: clean, source });
  };

  // 1. Exact lexicon hits (highest precision for Bangladeshi Bengali)
  if (BENGALI_LEXICON[lower]) {
    for (const word of BENGALI_LEXICON[lower]) {
      add(word, 'lexicon');
    }
  }

  // 2. Primary algorithmic transliteration
  const primaryRule = transliterateByRules(token, {
    initialAAsAa: lower.startsWith('a') && lower.length > 2,
    oAsInherent: true,
    keepConjuncts: true,
  });
  add(primaryRule, 'phonetic');

  // 3. Alternate vowel/consonant variants so users always have meaningful 1-4 options
  const variants: RuleOptions[] = [
    { initialAAsAa: false, oAsInherent: true, keepConjuncts: true },
    { initialAAsAa: true, oAsInherent: false, keepConjuncts: true },
    { initialAAsAa: false, oAsInherent: false, sAsSh: true, keepConjuncts: true },
    { initialAAsAa: false, oAsInherent: true, tAsRetroflex: true, keepConjuncts: true },
    { initialAAsAa: true, oAsInherent: true, keepConjuncts: false },
  ];

  for (const variant of variants) {
    if (results.length >= 4) break;
    add(transliterateByRules(token, variant), 'phonetic');
  }

  // 4. Prefix completions from lexicon if still under 4 candidates
  if (results.length < 4 && lower.length >= 2) {
    for (const [key, words] of Object.entries(BENGALI_LEXICON)) {
      if (key.startsWith(lower) && key !== lower) {
        add(words[0], 'lexicon');
        if (results.length >= 4) break;
      }
    }
  }

  // Keep top 4 Bengali candidates + 5th slot for keeping original English word (just like Google Input Tools)
  const topFour = results.slice(0, 4);
  if (!seen.has(token)) {
    topFour.push({ text: token, source: 'raw' });
  }
  return topFour.slice(0, 5);
}

/**
 * Merges cloud Gemini context-aware candidates with local candidates,
 * preserving instant responsiveness while placing AI's top contextual picks first.
 */
export function mergeCloudCandidates(
  rawToken: string,
  local: PhoneticCandidate[],
  cloudWords: string[]
): PhoneticCandidate[] {
  const seen = new Set<string>();
  const merged: PhoneticCandidate[] = [];

  for (const word of cloudWords) {
    const clean = word.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      merged.push({ text: clean, source: 'ai' });
    }
  }

  for (const item of local) {
    if (item.source === 'raw') continue;
    if (!seen.has(item.text)) {
      seen.add(item.text);
      merged.push(item);
    }
  }

  const topFour = merged.slice(0, 4);
  if (!seen.has(rawToken)) {
    topFour.push({ text: rawToken, source: 'raw' });
  }
  return topFour.slice(0, 5);
}

export interface PhoneticGuideGroup {
  title: string;
  entries: Array<{ latin: string; bengali: string; example?: string }>;
}

export const PHONETIC_GUIDE_GROUPS: PhoneticGuideGroup[] = [
  {
    title: 'Vowels (স্বরবর্ণ)',
    entries: [
      { latin: 'a', bengali: 'অ / া', example: 'amar → আমার' },
      { latin: 'aa', bengali: 'আ / া', example: 'akash → আকাশ' },
      { latin: 'i / ii', bengali: 'ই ি / ঈ ী', example: 'din → দিন' },
      { latin: 'u / uu', bengali: 'উ ু / ঊ ূ', example: 'sundor → সুন্দর' },
      { latin: 'e / oi', bengali: 'এ ে / ঐ ৈ', example: 'desh → দেশ' },
      { latin: 'o / ou', bengali: 'ও ো / ঔ ৌ', example: 'shonar → সোনার' },
    ],
  },
  {
    title: 'Key Consonants (ব্যঞ্জনবর্ণ)',
    entries: [
      { latin: 'k / kh', bengali: 'ক / খ', example: 'kotha → কথা' },
      { latin: 'g / gh', bengali: 'গ / ঘ', example: 'gaan → গান' },
      { latin: 'c / ch / chh', bengali: 'চ / ছ', example: 'chithi → চিঠি' },
      { latin: 't / th / T / Th', bengali: 'ত / থ / ট / ঠ', example: 'tumi → তুমি' },
      { latin: 'd / dh / D / Dh', bengali: 'দ / ধ / ড / ঢ', example: 'dhaka → ঢাকা' },
      { latin: 'ph / f / bh / v', bengali: 'ফ / ভ', example: 'bhalo → ভালো' },
      { latin: 'sh / S / s', bengali: 'শ / ষ / স', example: 'shuvo → শুভ' },
      { latin: 'ng / ^ / :', bengali: 'ং / ঁ / ঃ', example: 'bangla → বাংলা' },
    ],
  },
  {
    title: 'Common Conjuncts (যুক্তবর্ণ)',
    entries: [
      { latin: 'ksh', bengali: 'ক্ষ', example: 'shikkha → শিক্ষা' },
      { latin: 'nd / ndh', bengali: 'ন্দ / ন্ধ', example: 'bondhu → বন্ধু' },
      { latin: 'pr / tr / kr', bengali: 'প্র / ত্র / ক্র', example: 'proshno → প্রশ্ন' },
      { latin: 'shT / st', bengali: 'ষ্ট / স্ত', example: 'brishti → বৃষ্টি' },
    ],
  },
];
