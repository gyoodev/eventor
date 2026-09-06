export interface BulgarianProvince {
  id: string;
  nameBg: string;
  nameEn: string;
  centerCityId: string;
}

export interface BulgarianCity {
  id: string;
  nameBg: string;
  nameEn: string;
  provinceId: string;
  provinceNameBg: string;
  provinceNameEn: string;
  isProvinceCenter?: boolean;
  isPopular?: boolean;
  postalCode?: string;
}

/**
 * All 28 administrative regions (области) in Bulgaria
 */
export const BULGARIAN_PROVINCES: BulgarianProvince[] = [
  { id: 'sofia-grad', nameBg: 'София-град', nameEn: 'Sofia City', centerCityId: 'Sofia' },
  { id: 'plovdiv', nameBg: 'Област Пловдив', nameEn: 'Plovdiv Province', centerCityId: 'Plovdiv' },
  { id: 'varna', nameBg: 'Област Варна', nameEn: 'Varna Province', centerCityId: 'Varna' },
  { id: 'burgas', nameBg: 'Област Бургас', nameEn: 'Burgas Province', centerCityId: 'Burgas' },
  { id: 'blagoevgrad', nameBg: 'Област Благоевград', nameEn: 'Blagoevgrad Province', centerCityId: 'Blagoevgrad' },
  { id: 'veliko-tarnovo', nameBg: 'Област Велико Търново', nameEn: 'Veliko Tarnovo Province', centerCityId: 'Veliko Tarnovo' },
  { id: 'vidin', nameBg: 'Област Видин', nameEn: 'Vidin Province', centerCityId: 'Vidin' },
  { id: 'vratsa', nameBg: 'Област Враца', nameEn: 'Vratsa Province', centerCityId: 'Vratsa' },
  { id: 'gabrovo', nameBg: 'Област Габрово', nameEn: 'Gabrovo Province', centerCityId: 'Gabrovo' },
  { id: 'dobrich', nameBg: 'Област Добрич', nameEn: 'Dobrich Province', centerCityId: 'Dobrich' },
  { id: 'kardzhali', nameBg: 'Област Кърджали', nameEn: 'Kardzhali Province', centerCityId: 'Kardzhali' },
  { id: 'kyustendil', nameBg: 'Област Кюстендил', nameEn: 'Kyustendil Province', centerCityId: 'Kyustendil' },
  { id: 'lovech', nameBg: 'Област Ловеч', nameEn: 'Lovech Province', centerCityId: 'Lovech' },
  { id: 'montana', nameBg: 'Област Монтана', nameEn: 'Montana Province', centerCityId: 'Montana' },
  { id: 'pazardzhik', nameBg: 'Област Пазарджик', nameEn: 'Pazardzhik Province', centerCityId: 'Pazardzhik' },
  { id: 'pernik', nameBg: 'Област Перник', nameEn: 'Pernik Province', centerCityId: 'Pernik' },
  { id: 'pleven', nameBg: 'Област Плевен', nameEn: 'Pleven Province', centerCityId: 'Pleven' },
  { id: 'razgrad', nameBg: 'Област Разград', nameEn: 'Razgrad Province', centerCityId: 'Razgrad' },
  { id: 'ruse', nameBg: 'Област Русе', nameEn: 'Ruse Province', centerCityId: 'Ruse' },
  { id: 'silistra', nameBg: 'Област Силистра', nameEn: 'Silistra Province', centerCityId: 'Silistra' },
  { id: 'sliven', nameBg: 'Област Сливен', nameEn: 'Sliven Province', centerCityId: 'Sliven' },
  { id: 'smolyan', nameBg: 'Област Смолян', nameEn: 'Smolyan Province', centerCityId: 'Smolyan' },
  { id: 'sofia-oblast', nameBg: 'Софийска област', nameEn: 'Sofia Province', centerCityId: 'Samokov' },
  { id: 'stara-zagora', nameBg: 'Област Стара Загора', nameEn: 'Stara Zagora Province', centerCityId: 'Stara Zagora' },
  { id: 'targovishte', nameBg: 'Област Търговище', nameEn: 'Targovishte Province', centerCityId: 'Targovishte' },
  { id: 'haskovo', nameBg: 'Област Хасково', nameEn: 'Haskovo Province', centerCityId: 'Haskovo' },
  { id: 'shumen', nameBg: 'Област Шумен', nameEn: 'Shumen Province', centerCityId: 'Shumen' },
  { id: 'yambol', nameBg: 'Област Ямбол', nameEn: 'Yambol Province', centerCityId: 'Yambol' },
];

/**
 * All cities, towns, and event resort centers in Bulgaria categorized by province
 */
export const BULGARIAN_CITIES: BulgarianCity[] = [
  // --- София-град ---
  { id: 'Sofia', nameBg: 'София', nameEn: 'Sofia', provinceId: 'sofia-grad', provinceNameBg: 'София-град', provinceNameEn: 'Sofia City', isProvinceCenter: true, isPopular: true, postalCode: '1000' },
  { id: 'Bankya', nameBg: 'Банкя', nameEn: 'Bankya', provinceId: 'sofia-grad', provinceNameBg: 'София-град', provinceNameEn: 'Sofia City', postalCode: '1320' },
  { id: 'Novi Iskar', nameBg: 'Нови Искър', nameEn: 'Novi Iskar', provinceId: 'sofia-grad', provinceNameBg: 'София-град', provinceNameEn: 'Sofia City', postalCode: '1280' },
  { id: 'Buhovo', nameBg: 'Бухово', nameEn: 'Buhovo', provinceId: 'sofia-grad', provinceNameBg: 'София-град', provinceNameEn: 'Sofia City', postalCode: '1830' },

  // --- Област Пловдив ---
  { id: 'Plovdiv', nameBg: 'Пловдив', nameEn: 'Plovdiv', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', isProvinceCenter: true, isPopular: true, postalCode: '4000' },
  { id: 'Asenovgrad', nameBg: 'Асеновград', nameEn: 'Asenovgrad', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', isPopular: true, postalCode: '4230' },
  { id: 'Karlovo', nameBg: 'Карлово', nameEn: 'Karlovo', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4300' },
  { id: 'Hisarya', nameBg: 'Хисаря', nameEn: 'Hisarya', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', isPopular: true, postalCode: '4180' },
  { id: 'Rakovski', nameBg: 'Раковски', nameEn: 'Rakovski', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4150' },
  { id: 'Parvomay', nameBg: 'Първомай', nameEn: 'Parvomay', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4270' },
  { id: 'Stamboliyski', nameBg: 'Стамболийски', nameEn: 'Stamboliyski', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4210' },
  { id: 'Sopot', nameBg: 'Сопот', nameEn: 'Sopot', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4330' },
  { id: 'Krichim', nameBg: 'Кричим', nameEn: 'Krichim', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4220' },
  { id: 'Perushtitsa', nameBg: 'Перущица', nameEn: 'Perushtitsa', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4225' },
  { id: 'Saedinenie', nameBg: 'Съединение', nameEn: 'Saedinenie', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4190' },
  { id: 'Banya (Plovdiv)', nameBg: 'Баня (Карловско)', nameEn: 'Banya', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4360' },
  { id: 'Kalofer', nameBg: 'Калофер', nameEn: 'Kalofer', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4370' },
  { id: 'Klisura', nameBg: 'Клисура', nameEn: 'Klisura', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4341' },
  { id: 'Kuklen', nameBg: 'Куклен', nameEn: 'Kuklen', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4101' },
  { id: 'Brezovo', nameBg: 'Брезово', nameEn: 'Brezovo', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4160' },
  { id: 'Sadovo', nameBg: 'Садово', nameEn: 'Sadovo', provinceId: 'plovdiv', provinceNameBg: 'Област Пловдив', provinceNameEn: 'Plovdiv Province', postalCode: '4122' },

  // --- Област Варна ---
  { id: 'Varna', nameBg: 'Варна', nameEn: 'Varna', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', isProvinceCenter: true, isPopular: true, postalCode: '9000' },
  { id: 'Aksakovo', nameBg: 'Аксаково', nameEn: 'Aksakovo', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9154' },
  { id: 'Beloslav', nameBg: 'Белослав', nameEn: 'Beloslav', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9178' },
  { id: 'Byala (Varna)', nameBg: 'Бяла (Варна)', nameEn: 'Byala', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9101' },
  { id: 'Devnya', nameBg: 'Девня', nameEn: 'Devnya', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9160' },
  { id: 'Dalgopol', nameBg: 'Дългопол', nameEn: 'Dalgopol', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9250' },
  { id: 'Provadiya', nameBg: 'Провадия', nameEn: 'Provadiya', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9200' },
  { id: 'Suvorovo', nameBg: 'Суворово', nameEn: 'Suvorovo', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9170' },
  { id: 'Valchi Dol', nameBg: 'Вълчи дол', nameEn: 'Valchi Dol', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9280' },
  { id: 'Golden Sands', nameBg: 'Златни пясъци', nameEn: 'Golden Sands', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', isPopular: true, postalCode: '9007' },
  { id: 'St Constantine and Helena', nameBg: 'Св. Св. Константин и Елена', nameEn: 'St. Constantine and Helena', provinceId: 'varna', provinceNameBg: 'Област Варна', provinceNameEn: 'Varna Province', postalCode: '9006' },

  // --- Област Бургас ---
  { id: 'Burgas', nameBg: 'Бургас', nameEn: 'Burgas', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isProvinceCenter: true, isPopular: true, postalCode: '8000' },
  { id: 'Nesebar', nameBg: 'Несебър', nameEn: 'Nesebar', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8230' },
  { id: 'Sozopol', nameBg: 'Созопол', nameEn: 'Sozopol', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8130' },
  { id: 'Pomorie', nameBg: 'Поморие', nameEn: 'Pomorie', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8200' },
  { id: 'Primorsko', nameBg: 'Приморско', nameEn: 'Primorsko', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8290' },
  { id: 'Tsarevo', nameBg: 'Царево', nameEn: 'Tsarevo', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8260' },
  { id: 'Sveti Vlas', nameBg: 'Свети Влас', nameEn: 'Sveti Vlas', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', isPopular: true, postalCode: '8256' },
  { id: 'Ahtopol', nameBg: 'Ахтопол', nameEn: 'Ahtopol', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8280' },
  { id: 'Kiten', nameBg: 'Китен', nameEn: 'Kiten', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8281' },
  { id: 'Obzor', nameBg: 'Обзор', nameEn: 'Obzor', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8250' },
  { id: 'Aytos', nameBg: 'Айтос', nameEn: 'Aytos', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8500' },
  { id: 'Karnobat', nameBg: 'Карнобат', nameEn: 'Karnobat', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8400' },
  { id: 'Kameno', nameBg: 'Камено', nameEn: 'Kameno', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8120' },
  { id: 'Malko Tarnovo', nameBg: 'Малко Търново', nameEn: 'Malko Tarnovo', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8350' },
  { id: 'Sredets', nameBg: 'Средец', nameEn: 'Sredets', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8300' },
  { id: 'Sungurlare', nameBg: 'Сунгурларе', nameEn: 'Sungurlare', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8440' },
  { id: 'Balgarovo', nameBg: 'Българово', nameEn: 'Balgarovo', provinceId: 'burgas', provinceNameBg: 'Област Бургас', provinceNameEn: 'Burgas Province', postalCode: '8110' },

  // --- Област Благоевград ---
  { id: 'Blagoevgrad', nameBg: 'Благоевград', nameEn: 'Blagoevgrad', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', isProvinceCenter: true, isPopular: true, postalCode: '2700' },
  { id: 'Bansko', nameBg: 'Банско', nameEn: 'Bansko', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', isPopular: true, postalCode: '2770' },
  { id: 'Sandanski', nameBg: 'Сандански', nameEn: 'Sandanski', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', isPopular: true, postalCode: '2800' },
  { id: 'Gotse Delchev', nameBg: 'Гоце Делчев', nameEn: 'Gotse Delchev', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2900' },
  { id: 'Petrich', nameBg: 'Петрич', nameEn: 'Petrich', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2850' },
  { id: 'Razlog', nameBg: 'Разлог', nameEn: 'Razlog', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2760' },
  { id: 'Belitsa', nameBg: 'Белица', nameEn: 'Belitsa', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2780' },
  { id: 'Dobrinishte', nameBg: 'Добринище', nameEn: 'Dobrinishte', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2777' },
  { id: 'Kresna', nameBg: 'Кресна', nameEn: 'Kresna', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2840' },
  { id: 'Melnik', nameBg: 'Мелник', nameEn: 'Melnik', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', isPopular: true, postalCode: '2820' },
  { id: 'Simitli', nameBg: 'Симитли', nameEn: 'Simitli', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2730' },
  { id: 'Hadzhidimovo', nameBg: 'Хаджидимово', nameEn: 'Hadzhidimovo', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2933' },
  { id: 'Yakoruda', nameBg: 'Якоруда', nameEn: 'Yakoruda', provinceId: 'blagoevgrad', provinceNameBg: 'Област Благоевград', provinceNameEn: 'Blagoevgrad Province', postalCode: '2790' },

  // --- Област Велико Търново ---
  { id: 'Veliko Tarnovo', nameBg: 'Велико Търново', nameEn: 'Veliko Tarnovo', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', isProvinceCenter: true, isPopular: true, postalCode: '5000' },
  { id: 'Gorna Oryahovitsa', nameBg: 'Горна Оряховица', nameEn: 'Gorna Oryahovitsa', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5100' },
  { id: 'Svishtov', nameBg: 'Свищов', nameEn: 'Svishtov', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5250' },
  { id: 'Elena', nameBg: 'Елена', nameEn: 'Elena', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', isPopular: true, postalCode: '5070' },
  { id: 'Pavlikeni', nameBg: 'Павликени', nameEn: 'Pavlikeni', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5200' },
  { id: 'Lyaskovets', nameBg: 'Лясковец', nameEn: 'Lyaskovets', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5140' },
  { id: 'Strazhitsa', nameBg: 'Стражица', nameEn: 'Strazhitsa', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5150' },
  { id: 'Polski Trambesh', nameBg: 'Полски Тръмбеш', nameEn: 'Polski Trambesh', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5180' },
  { id: 'Suhindol', nameBg: 'Сухиндол', nameEn: 'Suhindol', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5240' },
  { id: 'Debelets', nameBg: 'Дебелец', nameEn: 'Debelets', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5030' },
  { id: 'Kilifarevo', nameBg: 'Килифарево', nameEn: 'Kilifarevo', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5050' },
  { id: 'Zlataritsa', nameBg: 'Златарица', nameEn: 'Zlataritsa', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5090' },
  { id: 'Byala Cherkva', nameBg: 'Бяла черква', nameEn: 'Byala Cherkva', provinceId: 'veliko-tarnovo', provinceNameBg: 'Област Велико Търново', provinceNameEn: 'Veliko Tarnovo Province', postalCode: '5220' },

  // --- Област Русе ---
  { id: 'Ruse', nameBg: 'Русе', nameEn: 'Ruse', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', isProvinceCenter: true, isPopular: true, postalCode: '7000' },
  { id: 'Byala (Ruse)', nameBg: 'Бяла (Русе)', nameEn: 'Byala', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7100' },
  { id: 'Vetovo', nameBg: 'Ветово', nameEn: 'Vetovo', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7080' },
  { id: 'Glodzhevo', nameBg: 'Глоджево', nameEn: 'Glodzhevo', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7084' },
  { id: 'Dve Mogili', nameBg: 'Две могили', nameEn: 'Dve Mogili', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7150' },
  { id: 'Marten', nameBg: 'Мартен', nameEn: 'Marten', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7058' },
  { id: 'Senovo', nameBg: 'Сеново', nameEn: 'Senovo', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7038' },
  { id: 'Slivo Pole', nameBg: 'Сливо поле', nameEn: 'Slivo Pole', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7060' },
  { id: 'Borovo', nameBg: 'Борово', nameEn: 'Borovo', provinceId: 'ruse', provinceNameBg: 'Област Русе', provinceNameEn: 'Ruse Province', postalCode: '7174' },

  // --- Област Стара Загора ---
  { id: 'Stara Zagora', nameBg: 'Стара Загора', nameEn: 'Stara Zagora', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', isProvinceCenter: true, isPopular: true, postalCode: '6000' },
  { id: 'Kazanlak', nameBg: 'Казанлък', nameEn: 'Kazanlak', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', isPopular: true, postalCode: '6100' },
  { id: 'Chirpan', nameBg: 'Чирпан', nameEn: 'Chirpan', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6200' },
  { id: 'Radnevo', nameBg: 'Раднево', nameEn: 'Radnevo', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6260' },
  { id: 'Galabovo', nameBg: 'Гълъбово', nameEn: 'Galabovo', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6280' },
  { id: 'Maglizh', nameBg: 'Мъглиж', nameEn: 'Maglizh', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6180' },
  { id: 'Pavel Banya', nameBg: 'Павел баня', nameEn: 'Pavel Banya', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', isPopular: true, postalCode: '6155' },
  { id: 'Nikolaevo', nameBg: 'Николаево', nameEn: 'Nikolaevo', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6190' },
  { id: 'Gurkovo', nameBg: 'Гурково', nameEn: 'Gurkovo', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6199' },
  { id: 'Shipka', nameBg: 'Шипка', nameEn: 'Shipka', provinceId: 'stara-zagora', provinceNameBg: 'Област Стара Загора', provinceNameEn: 'Stara Zagora Province', postalCode: '6150' },

  // --- Област Плевен ---
  { id: 'Pleven', nameBg: 'Плевен', nameEn: 'Pleven', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', isProvinceCenter: true, isPopular: true, postalCode: '5800' },
  { id: 'Cherven Bryag', nameBg: 'Червен бряг', nameEn: 'Cherven Bryag', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5980' },
  { id: 'Levski', nameBg: 'Левски', nameEn: 'Levski', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5900' },
  { id: 'Nikopol', nameBg: 'Никопол', nameEn: 'Nikopol', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5940' },
  { id: 'Belene', nameBg: 'Белене', nameEn: 'Belene', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5930' },
  { id: 'Dolni Dabnik', nameBg: 'Долни Дъбник', nameEn: 'Dolni Dabnik', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5880' },
  { id: 'Trastenik', nameBg: 'Тръстеник', nameEn: 'Trastenik', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5857' },
  { id: 'Knezha', nameBg: 'Кнежа', nameEn: 'Knezha', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5835' },
  { id: 'Gulyantsi', nameBg: 'Гулянци', nameEn: 'Gulyantsi', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5960' },
  { id: 'Iskar', nameBg: 'Искър', nameEn: 'Iskar', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5868' },
  { id: 'Pordim', nameBg: 'Пордим', nameEn: 'Pordim', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5898' },
  { id: 'Slavyanovo', nameBg: 'Славяново', nameEn: 'Slavyanovo', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5840' },
  { id: 'Dolna Mitropoliya', nameBg: 'Долна Митрополия', nameEn: 'Dolna Mitropoliya', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5855' },
  { id: 'Koynare', nameBg: 'Койнаре', nameEn: 'Koynare', provinceId: 'pleven', provinceNameBg: 'Област Плевен', provinceNameEn: 'Pleven Province', postalCode: '5986' },

  // --- Област Сливен ---
  { id: 'Sliven', nameBg: 'Сливен', nameEn: 'Sliven', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', isProvinceCenter: true, isPopular: true, postalCode: '8800' },
  { id: 'Nova Zagora', nameBg: 'Нова Загора', nameEn: 'Nova Zagora', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', postalCode: '8900' },
  { id: 'Kotel', nameBg: 'Котел', nameEn: 'Kotel', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', isPopular: true, postalCode: '8970' },
  { id: 'Tvarditsa', nameBg: 'Твърдица', nameEn: 'Tvarditsa', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', postalCode: '8890' },
  { id: 'Shivachevo', nameBg: 'Шивачево', nameEn: 'Shivachevo', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', postalCode: '8895' },
  { id: 'Kermen', nameBg: 'Кермен', nameEn: 'Kermen', provinceId: 'sliven', provinceNameBg: 'Област Сливен', provinceNameEn: 'Sliven Province', postalCode: '8870' },

  // --- Област Добрич ---
  { id: 'Dobrich', nameBg: 'Добрич', nameEn: 'Dobrich', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', isProvinceCenter: true, isPopular: true, postalCode: '9300' },
  { id: 'Balchik', nameBg: 'Балчик', nameEn: 'Balchik', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', isPopular: true, postalCode: '9600' },
  { id: 'Kavarna', nameBg: 'Каварна', nameEn: 'Kavarna', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', isPopular: true, postalCode: '9650' },
  { id: 'General Toshevo', nameBg: 'Генерал Тошево', nameEn: 'General Toshevo', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', postalCode: '9500' },
  { id: 'Tervel', nameBg: 'Тервел', nameEn: 'Tervel', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', postalCode: '9450' },
  { id: 'Shabla', nameBg: 'Шабла', nameEn: 'Shabla', provinceId: 'dobrich', provinceNameBg: 'Област Добрич', provinceNameEn: 'Dobrich Province', postalCode: '9680' },

  // --- Област Шумен ---
  { id: 'Shumen', nameBg: 'Шумен', nameEn: 'Shumen', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', isProvinceCenter: true, isPopular: true, postalCode: '9700' },
  { id: 'Veliki Preslav', nameBg: 'Велики Преслав', nameEn: 'Veliki Preslav', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', isPopular: true, postalCode: '9850' },
  { id: 'Novi Pazar', nameBg: 'Нови пазар', nameEn: 'Novi Pazar', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9900' },
  { id: 'Smyadovo', nameBg: 'Смядово', nameEn: 'Smyadovo', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9820' },
  { id: 'Pliska', nameBg: 'Плиска', nameEn: 'Pliska', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9920' },
  { id: 'Kaolinovo', nameBg: 'Каолиново', nameEn: 'Kaolinovo', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9931' },
  { id: 'Varbitsa', nameBg: 'Върбица', nameEn: 'Varbitsa', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9870' },
  { id: 'Kaspichan', nameBg: 'Каспичан', nameEn: 'Kaspichan', provinceId: 'shumen', provinceNameBg: 'Област Шумен', provinceNameEn: 'Shumen Province', postalCode: '9930' },

  // --- Област Хасково ---
  { id: 'Haskovo', nameBg: 'Хасково', nameEn: 'Haskovo', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', isProvinceCenter: true, isPopular: true, postalCode: '6300' },
  { id: 'Dimitrovgrad', nameBg: 'Димитровград', nameEn: 'Dimitrovgrad', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', isPopular: true, postalCode: '6400' },
  { id: 'Harmanli', nameBg: 'Харманли', nameEn: 'Harmanli', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6450' },
  { id: 'Svilengrad', nameBg: 'Свиленград', nameEn: 'Svilengrad', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6500' },
  { id: 'Topolovgrad', nameBg: 'Тополовград', nameEn: 'Topolovgrad', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6560' },
  { id: 'Lyubimets', nameBg: 'Любимец', nameEn: 'Lyubimets', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6550' },
  { id: 'Simeonovgrad', nameBg: 'Симеоновград', nameEn: 'Simeonovgrad', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6490' },
  { id: 'Ivaylovgrad', nameBg: 'Ивайловград', nameEn: 'Ivaylovgrad', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6570' },
  { id: 'Madzharovo', nameBg: 'Маджарово', nameEn: 'Madzharovo', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6480' },
  { id: 'Merichleri', nameBg: 'Меричлери', nameEn: 'Merichleri', provinceId: 'haskovo', provinceNameBg: 'Област Хасково', provinceNameEn: 'Haskovo Province', postalCode: '6430' },

  // --- Област Пазарджик ---
  { id: 'Pazardzhik', nameBg: 'Пазарджик', nameEn: 'Pazardzhik', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', isProvinceCenter: true, isPopular: true, postalCode: '4400' },
  { id: 'Velingrad', nameBg: 'Велинград', nameEn: 'Velingrad', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', isPopular: true, postalCode: '4600' },
  { id: 'Panagyurishte', nameBg: 'Панагюрище', nameEn: 'Panagyurishte', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', isPopular: true, postalCode: '4500' },
  { id: 'Peshtera', nameBg: 'Пещера', nameEn: 'Peshtera', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4580' },
  { id: 'Septemvri', nameBg: 'Септември', nameEn: 'Septemvri', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4490' },
  { id: 'Rakitovo', nameBg: 'Ракитово', nameEn: 'Rakitovo', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4640' },
  { id: 'Strelcha', nameBg: 'Стрелча', nameEn: 'Strelcha', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4530' },
  { id: 'Bratsigovo', nameBg: 'Брацигово', nameEn: 'Bratsigovo', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4579' },
  { id: 'Batak', nameBg: 'Батак', nameEn: 'Batak', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4580' },
  { id: 'Belovo', nameBg: 'Белово', nameEn: 'Belovo', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4470' },
  { id: 'Kostandovo', nameBg: 'Костандово', nameEn: 'Kostandovo', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4643' },
  { id: 'Vetren', nameBg: 'Ветрен', nameEn: 'Vetren', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4480' },
  { id: 'Sarnitsa', nameBg: 'Сърница', nameEn: 'Sarnitsa', provinceId: 'pazardzhik', provinceNameBg: 'Област Пазарджик', provinceNameEn: 'Pazardzhik Province', postalCode: '4633' },

  // --- Област Перник ---
  { id: 'Pernik', nameBg: 'Перник', nameEn: 'Pernik', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', isProvinceCenter: true, isPopular: true, postalCode: '2300' },
  { id: 'Radomir', nameBg: 'Радомир', nameEn: 'Radomir', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', postalCode: '2400' },
  { id: 'Breznik', nameBg: 'Брезник', nameEn: 'Breznik', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', postalCode: '2360' },
  { id: 'Tran', nameBg: 'Трън', nameEn: 'Tran', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', postalCode: '2460' },
  { id: 'Batanovtsi', nameBg: 'Батановци', nameEn: 'Batanovtsi', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', postalCode: '2340' },
  { id: 'Zemen', nameBg: 'Земен', nameEn: 'Zemen', provinceId: 'pernik', provinceNameBg: 'Област Перник', provinceNameEn: 'Pernik Province', postalCode: '2440' },

  // --- Област Ямбол ---
  { id: 'Yambol', nameBg: 'Ямбол', nameEn: 'Yambol', provinceId: 'yambol', provinceNameBg: 'Област Ямбол', provinceNameEn: 'Yambol Province', isProvinceCenter: true, isPopular: true, postalCode: '8600' },
  { id: 'Elhovo', nameBg: 'Елхово', nameEn: 'Elhovo', provinceId: 'yambol', provinceNameBg: 'Област Ямбол', provinceNameEn: 'Yambol Province', postalCode: '8700' },
  { id: 'Straldzha', nameBg: 'Стралджа', nameEn: 'Straldzha', provinceId: 'yambol', provinceNameBg: 'Област Ямбол', provinceNameEn: 'Yambol Province', postalCode: '8680' },
  { id: 'Bolyarovo', nameBg: 'Болярово', nameEn: 'Bolyarovo', provinceId: 'yambol', provinceNameBg: 'Област Ямбол', provinceNameEn: 'Yambol Province', postalCode: '8720' },

  // --- Област Враца ---
  { id: 'Vratsa', nameBg: 'Враца', nameEn: 'Vratsa', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', isProvinceCenter: true, isPopular: true, postalCode: '3000' },
  { id: 'Kozloduy', nameBg: 'Козлодуй', nameEn: 'Kozloduy', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', isPopular: true, postalCode: '3320' },
  { id: 'Byala Slatina', nameBg: 'Бяла Слатина', nameEn: 'Byala Slatina', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3200' },
  { id: 'Mezdra', nameBg: 'Мездра', nameEn: 'Mezdra', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3100' },
  { id: 'Oryahovo', nameBg: 'Оряхово', nameEn: 'Oryahovo', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3300' },
  { id: 'Krivodol', nameBg: 'Криводол', nameEn: 'Krivodol', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3060' },
  { id: 'Miziya', nameBg: 'Мизия', nameEn: 'Miziya', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3330' },
  { id: 'Roman', nameBg: 'Роман', nameEn: 'Roman', provinceId: 'vratsa', provinceNameBg: 'Област Враца', provinceNameEn: 'Vratsa Province', postalCode: '3130' },

  // --- Област Габрово ---
  { id: 'Gabrovo', nameBg: 'Габрово', nameEn: 'Gabrovo', provinceId: 'gabrovo', provinceNameBg: 'Област Габрово', provinceNameEn: 'Gabrovo Province', isProvinceCenter: true, isPopular: true, postalCode: '5300' },
  { id: 'Sevlievo', nameBg: 'Севлиево', nameEn: 'Sevlievo', provinceId: 'gabrovo', provinceNameBg: 'Област Габрово', provinceNameEn: 'Gabrovo Province', isPopular: true, postalCode: '5400' },
  { id: 'Tryavna', nameBg: 'Трявна', nameEn: 'Tryavna', provinceId: 'gabrovo', provinceNameBg: 'Област Габрово', provinceNameEn: 'Gabrovo Province', isPopular: true, postalCode: '5350' },
  { id: 'Dryanovo', nameBg: 'Дряново', nameEn: 'Dryanovo', provinceId: 'gabrovo', provinceNameBg: 'Област Габрово', provinceNameEn: 'Gabrovo Province', postalCode: '5370' },
  { id: 'Plachkovtsi', nameBg: 'Плачковци', nameEn: 'Plachkovtsi', provinceId: 'gabrovo', provinceNameBg: 'Област Габрово', provinceNameEn: 'Gabrovo Province', postalCode: '5360' },

  // --- Област Видин ---
  { id: 'Vidin', nameBg: 'Видин', nameEn: 'Vidin', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', isProvinceCenter: true, isPopular: true, postalCode: '3700' },
  { id: 'Belogradchik', nameBg: 'Белоградчик', nameEn: 'Belogradchik', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', isPopular: true, postalCode: '3900' },
  { id: 'Kula', nameBg: 'Кула', nameEn: 'Kula', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', postalCode: '3800' },
  { id: 'Bregovo', nameBg: 'Брегово', nameEn: 'Bregovo', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', postalCode: '3790' },
  { id: 'Gramada', nameBg: 'Грамада', nameEn: 'Грамада', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', postalCode: '3830' },
  { id: 'Dimovo', nameBg: 'Димово', nameEn: 'Dimovo', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', postalCode: '3750' },
  { id: 'Dunavtsi', nameBg: 'Дунавци', nameEn: 'Dunavtsi', provinceId: 'vidin', provinceNameBg: 'Област Видин', provinceNameEn: 'Vidin Province', postalCode: '3740' },

  // --- Област Монтана ---
  { id: 'Montana', nameBg: 'Монтана', nameEn: 'Montana', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', isProvinceCenter: true, isPopular: true, postalCode: '3400' },
  { id: 'Lom', nameBg: 'Лом', nameEn: 'Lom', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', postalCode: '3600' },
  { id: 'Berkovitsa', nameBg: 'Берковица', nameEn: 'Berkovitsa', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', isPopular: true, postalCode: '3500' },
  { id: 'Varshets', nameBg: 'Вършец', nameEn: 'Varshets', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', isPopular: true, postalCode: '3540' },
  { id: 'Valchedram', nameBg: 'Вълчедръм', nameEn: 'Valchedram', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', postalCode: '3650' },
  { id: 'Chiprovtsi', nameBg: 'Чипровци', nameEn: 'Chiprovtsi', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', postalCode: '3460' },
  { id: 'Boychinovtsi', nameBg: 'Бойчиновци', nameEn: 'Boychinovtsi', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', postalCode: '3430' },
  { id: 'Brusartsi', nameBg: 'Брусарци', nameEn: 'Brusartsi', provinceId: 'montana', provinceNameBg: 'Област Монтана', provinceNameEn: 'Montana Province', postalCode: '3680' },

  // --- Област Ловеч ---
  { id: 'Lovech', nameBg: 'Ловеч', nameEn: 'Lovech', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', isProvinceCenter: true, isPopular: true, postalCode: '5500' },
  { id: 'Troyan', nameBg: 'Троян', nameEn: 'Troyan', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', isPopular: true, postalCode: '5600' },
  { id: 'Teteven', nameBg: 'Тетевен', nameEn: 'Teteven', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', isPopular: true, postalCode: '5700' },
  { id: 'Lukovit', nameBg: 'Луковит', nameEn: 'Lukovit', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', postalCode: '5770' },
  { id: 'Apriltsi', nameBg: 'Априлци', nameEn: 'Apriltsi', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', isPopular: true, postalCode: '5641' },
  { id: 'Yablanitsa', nameBg: 'Ябланица', nameEn: 'Yablanitsa', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', postalCode: '5750' },
  { id: 'Ugarchin', nameBg: 'Угърчин', nameEn: 'Ugarchin', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', postalCode: '5580' },
  { id: 'Letnitsa', nameBg: 'Летница', nameEn: 'Letnitsa', provinceId: 'lovech', provinceNameBg: 'Област Ловеч', provinceNameEn: 'Lovech Province', postalCode: '5570' },

  // --- Област Кюстендил ---
  { id: 'Kyustendil', nameBg: 'Кюстендил', nameEn: 'Kyustendil', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', isProvinceCenter: true, isPopular: true, postalCode: '2500' },
  { id: 'Dupnitsa', nameBg: 'Дупница', nameEn: 'Dupnitsa', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', isPopular: true, postalCode: '2600' },
  { id: 'Bobov Dol', nameBg: 'Бобов дол', nameEn: 'Bobov Dol', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', postalCode: '2670' },
  { id: 'Sapareva Banya', nameBg: 'Сапарева баня', nameEn: 'Sapareva Banya', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', isPopular: true, postalCode: '2650' },
  { id: 'Rila', nameBg: 'Рила', nameEn: 'Rila', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', postalCode: '2630' },
  { id: 'Kocherinovo', nameBg: 'Кочериново', nameEn: 'Kocherinovo', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', postalCode: '2640' },
  { id: 'Boboshevo', nameBg: 'Бобошево', nameEn: 'Boboshevo', provinceId: 'kyustendil', provinceNameBg: 'Област Кюстендил', provinceNameEn: 'Kyustendil Province', postalCode: '2660' },

  // --- Област Кърджали ---
  { id: 'Kardzhali', nameBg: 'Кърджали', nameEn: 'Kardzhali', provinceId: 'kardzhali', provinceNameBg: 'Област Кърджали', provinceNameEn: 'Kardzhali Province', isProvinceCenter: true, isPopular: true, postalCode: '6600' },
  { id: 'Momchilgrad', nameBg: 'Момчилград', nameEn: 'Momchilgrad', provinceId: 'kardzhali', provinceNameBg: 'Област Кърджали', provinceNameEn: 'Kardzhali Province', postalCode: '6800' },
  { id: 'Krumovgrad', nameBg: 'Крумовград', nameEn: 'Krumovgrad', provinceId: 'kardzhali', provinceNameBg: 'Област Кърджали', provinceNameEn: 'Kardzhali Province', postalCode: '6900' },
  { id: 'Ardino', nameBg: 'Ардино', nameEn: 'Ardino', provinceId: 'kardzhali', provinceNameBg: 'Област Кърджали', provinceNameEn: 'Kardzhali Province', postalCode: '6750' },
  { id: 'Dzhebel', nameBg: 'Джебел', nameEn: 'Dzhebel', provinceId: 'kardzhali', provinceNameBg: 'Област Кърджали', provinceNameEn: 'Kardzhali Province', postalCode: '6850' },

  // --- Област Разград ---
  { id: 'Razgrad', nameBg: 'Разград', nameEn: 'Razgrad', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', isProvinceCenter: true, isPopular: true, postalCode: '7200' },
  { id: 'Isperih', nameBg: 'Исперих', nameEn: 'Isperih', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', postalCode: '7400' },
  { id: 'Kubrat', nameBg: 'Кубрат', nameEn: 'Kubrat', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', postalCode: '7300' },
  { id: 'Zavet', nameBg: 'Завет', nameEn: 'Zavet', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', postalCode: '7330' },
  { id: 'Loznitsa', nameBg: 'Лозница', nameEn: 'Loznitsa', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', postalCode: '7290' },
  { id: 'Tsar Kaloyan', nameBg: 'Цар Калоян', nameEn: 'Tsar Kaloyan', provinceId: 'razgrad', provinceNameBg: 'Област Разград', provinceNameEn: 'Razgrad Province', postalCode: '7280' },

  // --- Област Силистра ---
  { id: 'Silistra', nameBg: 'Силистра', nameEn: 'Silistra', provinceId: 'silistra', provinceNameBg: 'Област Силистра', provinceNameEn: 'Silistra Province', isProvinceCenter: true, isPopular: true, postalCode: '7500' },
  { id: 'Tutrakan', nameBg: 'Тутракан', nameEn: 'Tutrakan', provinceId: 'silistra', provinceNameBg: 'Област Силистра', provinceNameEn: 'Silistra Province', postalCode: '7650' },
  { id: 'Dulovo', nameBg: 'Дулово', nameEn: 'Dulovo', provinceId: 'silistra', provinceNameBg: 'Област Силистра', provinceNameEn: 'Silistra Province', postalCode: '7670' },
  { id: 'Alfatar', nameBg: 'Алфатар', nameEn: 'Alfatar', provinceId: 'silistra', provinceNameBg: 'Област Силистра', provinceNameEn: 'Silistra Province', postalCode: '7570' },
  { id: 'Glavinitsa', nameBg: 'Главиница', nameEn: 'Glavinitsa', provinceId: 'silistra', provinceNameBg: 'Област Силистра', provinceNameEn: 'Silistra Province', postalCode: '7630' },

  // --- Област Смолян ---
  { id: 'Smolyan', nameBg: 'Смолян', nameEn: 'Smolyan', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', isProvinceCenter: true, isPopular: true, postalCode: '4700' },
  { id: 'Pamporovo', nameBg: 'Пампорово', nameEn: 'Pamporovo', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', isPopular: true, postalCode: '4870' },
  { id: 'Devin', nameBg: 'Девин', nameEn: 'Devin', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', isPopular: true, postalCode: '4800' },
  { id: 'Zlatograd', nameBg: 'Златоград', nameEn: 'Zlatograd', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', isPopular: true, postalCode: '4980' },
  { id: 'Chepelare', nameBg: 'Чепеларе', nameEn: 'Chepelare', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', isPopular: true, postalCode: '4850' },
  { id: 'Madan', nameBg: 'Мадан', nameEn: 'Madan', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', postalCode: '4900' },
  { id: 'Rudozem', nameBg: 'Рудозем', nameEn: 'Rudozem', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', postalCode: '4960' },
  { id: 'Dospat', nameBg: 'Доспат', nameEn: 'Dospat', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', postalCode: '4831' },
  { id: 'Nedelino', nameBg: 'Неделино', nameEn: 'Nedelino', provinceId: 'smolyan', provinceNameBg: 'Област Смолян', provinceNameEn: 'Smolyan Province', postalCode: '4990' },

  // --- Софийска област ---
  { id: 'Samokov', nameBg: 'Самоков', nameEn: 'Samokov', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', isProvinceCenter: true, isPopular: true, postalCode: '2000' },
  { id: 'Borovets', nameBg: 'Боровец', nameEn: 'Borovets', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', isPopular: true, postalCode: '2010' },
  { id: 'Botevgrad', nameBg: 'Ботевград', nameEn: 'Botevgrad', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', isPopular: true, postalCode: '2140' },
  { id: 'Ihtiman', nameBg: 'Ихтиман', nameEn: 'Ihtiman', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2050' },
  { id: 'Kostinbrod', nameBg: 'Костинброд', nameEn: 'Kostinbrod', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2230' },
  { id: 'Svoge', nameBg: 'Своге', nameEn: 'Svoge', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2260' },
  { id: 'Elin Pelin', nameBg: 'Елин Пелин', nameEn: 'Elin Pelin', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2100' },
  { id: 'Pirdop', nameBg: 'Пирдоп', nameEn: 'Pirdop', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2070' },
  { id: 'Zlatitsa', nameBg: 'Златица', nameEn: 'Zlatitsa', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2080' },
  { id: 'Slivnitsa', nameBg: 'Сливница', nameEn: 'Slivnitsa', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2200' },
  { id: 'Koprivshtitsa', nameBg: 'Копривщица', nameEn: 'Koprivshtitsa', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', isPopular: true, postalCode: '2077' },
  { id: 'Etropole', nameBg: 'Етрополе', nameEn: 'Etropole', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2180' },
  { id: 'Godech', nameBg: 'Годеч', nameEn: 'Godech', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2240' },
  { id: 'Pravets', nameBg: 'Правец', nameEn: 'Pravets', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', isPopular: true, postalCode: '2161' },
  { id: 'Dragoman', nameBg: 'Драгоман', nameEn: 'Dragoman', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2210' },
  { id: 'Dolna Banya', nameBg: 'Долна баня', nameEn: 'Dolna Banya', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2040' },
  { id: 'Kostenets', nameBg: 'Костенец', nameEn: 'Kostenets', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2030' },
  { id: 'Bozhurishte', nameBg: 'Божурище', nameEn: 'Bozhurishte', provinceId: 'sofia-oblast', provinceNameBg: 'Софийска област', provinceNameEn: 'Sofia Province', postalCode: '2227' },

  // --- Област Търговище ---
  { id: 'Targovishte', nameBg: 'Търговище', nameEn: 'Targovishte', provinceId: 'targovishte', provinceNameBg: 'Област Търговище', provinceNameEn: 'Targovishte Province', isProvinceCenter: true, isPopular: true, postalCode: '7700' },
  { id: 'Popovo', nameBg: 'Попово', nameEn: 'Popovo', provinceId: 'targovishte', provinceNameBg: 'Област Търговище', provinceNameEn: 'Targovishte Province', postalCode: '7800' },
  { id: 'Omurtag', nameBg: 'Омуртаг', nameEn: 'Omurtag', provinceId: 'targovishte', provinceNameBg: 'Област Търговище', provinceNameEn: 'Targovishte Province', postalCode: '7900' },
  { id: 'Opaka', nameBg: 'Опака', nameEn: 'Opaka', provinceId: 'targovishte', provinceNameBg: 'Област Търговище', provinceNameEn: 'Targovishte Province', postalCode: '7840' },
  { id: 'Antonovo', nameBg: 'Антоново', nameEn: 'Antonovo', provinceId: 'targovishte', provinceNameBg: 'Област Търговище', provinceNameEn: 'Targovishte Province', postalCode: '7970' },
];

/**
 * Top most popular Bulgarian event destinations
 */
export const POPULAR_BULGARIAN_CITIES: BulgarianCity[] = BULGARIAN_CITIES.filter((c) => c.isPopular);

/**
 * Helper to get display name for city in either BG or EN
 */
export function getCityDisplayName(cityIdOrName: string | undefined, lang: string = 'bg'): string {
  if (!cityIdOrName) return '';
  const trimmed = cityIdOrName.trim();
  const found = BULGARIAN_CITIES.find(
    (c) =>
      c.id.toLowerCase() === trimmed.toLowerCase() ||
      c.nameBg.toLowerCase() === trimmed.toLowerCase() ||
      c.nameEn.toLowerCase() === trimmed.toLowerCase()
  );
  if (found) {
    return lang === 'bg' ? found.nameBg : found.nameEn;
  }
  return trimmed;
}

/**
 * Helper to get province display name in either BG or EN
 */
export function getProvinceDisplayName(provinceId: string | undefined, lang: string = 'bg'): string {
  if (!provinceId) return '';
  const trimmed = provinceId.trim();
  const found = BULGARIAN_PROVINCES.find(
    (p) =>
      p.id.toLowerCase() === trimmed.toLowerCase() ||
      p.nameBg.toLowerCase() === trimmed.toLowerCase() ||
      p.nameEn.toLowerCase() === trimmed.toLowerCase()
  );
  if (found) {
    return lang === 'bg' ? found.nameBg : found.nameEn;
  }
  return trimmed;
}

/**
 * Get all cities in a specific province
 */
export function getCitiesByProvince(provinceId: string): BulgarianCity[] {
  return BULGARIAN_CITIES.filter((c) => c.provinceId.toLowerCase() === provinceId.toLowerCase());
}

/**
 * Search cities by query (in BG or EN)
 */
export function searchBulgarianCities(query: string, lang: string = 'bg', limit = 20): BulgarianCity[] {
  if (!query || query.trim() === '') return BULGARIAN_CITIES.slice(0, limit);
  const q = query.trim().toLowerCase();
  return BULGARIAN_CITIES.filter((c) => {
    return (
      c.nameBg.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.provinceNameBg.toLowerCase().includes(q) ||
      c.provinceNameEn.toLowerCase().includes(q) ||
      (c.postalCode && c.postalCode.includes(q))
    );
  }).slice(0, limit);
}
