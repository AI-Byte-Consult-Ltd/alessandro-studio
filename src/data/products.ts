// Alessandro Studio catalogue.
//
// Every piece is printed by us from a design by AGo3D (MakerWorld @Adamuss).
// Selling prints of these designs is covered by the designer's MakerWorld Commercial
// License (bought 09.12.2026). The designer gave written permission (09.12.2026) to use
// the original model photos in the shop and promo material; their description texts are not used.
//
// Designs built on someone else's characters (films, games, cartoons, sports
// trademarks) were left out on purpose. Exception by the owner's word (13.12.2026): Dr. Doom.
//
// These are the defaults. Title, description, price, photos and "hidden" are edited live in
// https://alessandro-studio.eu/admin/ and served by the shop API (see src/data/shop.ts);
// the site merges them over this list at load time.

export type BuiltinCategory = "christmas" | "winter" | "autumn" | "halloween" | "animals" | "heroes" | "decor" | "gifts";
/** A section listed here or one the owner added in the admin panel (its id comes from the database). */
export type Category = string;

/** One size of a product: centimetres and price in EUR. */
export interface SizeOption {
  size: number;
  price: number;
}

export interface Product {
  id: string;
  /** MakerWorld model id of the design (for the licence record and attribution); 0 for the owner's own piece. */
  mw: number;
  category: Category;
  /** Title exactly as on MakerWorld; the admin panel can override it. */
  title: string;
  name: { en: string; bg: string; ru: string };
  /** Flexi = articulated body; decor = sculptural single-colour piece; figure = a piece filled in by the owner. */
  kind: "goofy" | "flexi" | "articulated" | "decor" | "gift" | "figure";
  price: number | null;
  /** Own description from the admin panel; empty = the generic text for its kind. */
  description: string;
  /** Photo URLs: the designer's cover (public/products/<id>.webp) unless photos are uploaded in the admin panel. */
  images: string[];
  /** Hidden in the admin panel: not shown and cannot be ordered. */
  hidden: boolean;
  /** Stock status from the admin panel: "" = normal sale without a count. */
  stock: StockStatus;
  /** Pieces left when stock is "available". */
  stockQty: number | null;
  /** Sizes on sale, smallest first (admin panel; standard 5 / 10 / 15 cm otherwise). Never empty. */
  sizes: SizeOption[];
  /** Shown in the "Popular" section too. */
  popular: boolean;
}

export type StockStatus = "" | "in_stock" | "sold_out" | "available" | "coming_soon";

/** Sold out and coming soon are shown but cannot be bought. */
export const canBuy = (p: Product) => p.price !== null && p.stock !== "sold_out" && p.stock !== "coming_soon";
/** Most pieces one order may take (the counted stock, or the general cap). */
export const maxQty = (p: Product, cap: number) => (p.stock === "available" && p.stockQty !== null ? Math.min(cap, p.stockQty) : cap);

type Row = [id: string, mw: number, category: BuiltinCategory, en: string, bg: string, ru: string, kind?: Product["kind"]];

const ROWS: Row[] = [
  // Christmas
  ["nutcracker", 3768418, "christmas", "Nutcracker", "Лешникотрошачка", "Щелкунчик"],
  ["santa", 3726417, "christmas", "Santa", "Дядо Коледа", "Санта"],
  ["reindeer", 3751390, "christmas", "Reindeer", "Еленче", "Оленёнок"],
  ["christmas-tree", 3646040, "christmas", "Christmas Tree", "Коледна елха", "Ёлочка"],
  ["snowman", 3655378, "christmas", "Snowman", "Снежко", "Снеговик"],
  ["gingerbread-man", 3665067, "christmas", "Gingerbread Man", "Човече от меденка", "Пряничный человечек"],
  ["candy-cane", 3627549, "christmas", "Candy Cane", "Захарен бастун", "Леденцовая трость"],
  ["bauble", 3612851, "christmas", "Christmas Bauble", "Коледна топка", "Ёлочный шар"],
  ["bauble-2", 3709459, "christmas", "Christmas Bauble No. 2", "Коледна топка №2", "Ёлочный шар №2"],
  ["bauble-3", 3760406, "christmas", "Christmas Bauble No. 3", "Коледна топка №3", "Ёлочный шар №3"],
  ["wreath", 3804011, "christmas", "Christmas Wreath", "Коледен венец", "Рождественский венок"],
  ["present-1", 3678255, "christmas", "Gift Box No. 1", "Подарък №1", "Подарок №1"],
  ["present-2", 3684712, "christmas", "Gift Box No. 2", "Подарък №2", "Подарок №2"],
  ["hot-chocolate", 3740896, "christmas", "Hot Chocolate Mug", "Чаша горещ шоколад", "Кружка какао"],
  ["christmas-star", 3844501, "christmas", "Christmas Star", "Коледна звезда", "Рождественская звезда"],
  ["santa-hat", 3867304, "christmas", "Santa Hat", "Шапка на Дядо Коледа", "Шапка Санты"],
  // Winter & autumn forest
  ["pinecone", 3579899, "winter", "Pine Cone", "Шишарка", "Шишка"],
  ["little-fawn", 3564655, "winter", "Little Fawn", "Сърничка", "Оленёнок-малыш"],
  ["hedgehog", 3538083, "winter", "Hedgehog", "Таралежче", "Ёжик"],
  ["chestnut", 3585795, "winter", "Chestnut", "Кестен", "Каштан"],
  ["mushroom", 3548740, "autumn", "Mushroom", "Гъбка", "Грибок"],
  ["acorn", 3523336, "autumn", "Acorn", "Жълъд", "Жёлудь"],
  ["leaf", 3521961, "autumn", "Autumn Leaf", "Есенно листо", "Осенний листик"],
  ["turkey", 3506238, "autumn", "Turkey", "Пуйка", "Индюк"],
  ["roast-turkey", 3592427, "autumn", "Roast Turkey", "Печена пуйка", "Запечённая индейка"],
  ["pigeon", 3606507, "autumn", "Pigeon", "Гълъб", "Голубь"],
  // Halloween
  ["pumpkin", 3253910, "halloween", "Pumpkin", "Тиква", "Тыква"],
  ["ghost", 3262485, "halloween", "Ghost", "Призрак", "Привидение"],
  ["witch", 3325996, "halloween", "Little Witch", "Вещица", "Ведьмочка"],
  ["witch-hat", 3482680, "halloween", "Witch Hat", "Вещерска шапка", "Шляпа ведьмы"],
  ["black-cat", 3340468, "halloween", "Black Cat", "Черна котка", "Чёрный кот"],
  ["bat", 3312516, "halloween", "Bat", "Прилепче", "Летучая мышь"],
  ["vampire", 3303178, "halloween", "Vampire", "Вампир", "Вампир"],
  ["skeleton", 3289516, "halloween", "Skeleton", "Скелет", "Скелет"],
  ["mummy", 3280524, "halloween", "Mummy", "Мумия", "Мумия"],
  ["zombie", 3407411, "halloween", "Zombie", "Зомби", "Зомби"],
  ["werewolf", 3378012, "halloween", "Werewolf", "Върколак", "Оборотень"],
  ["grim-reaper", 3350737, "halloween", "Grim Reaper", "Смърт с коса", "Жнец"],
  ["candle", 3360391, "halloween", "Candle", "Свещ", "Свеча"],
  ["scarecrow", 3440103, "halloween", "Scarecrow", "Плашило", "Пугало"],
  ["gravestones", 3451610, "halloween", "Gravestones", "Надгробни камъни", "Надгробия"],
  ["dr-doom", 3797213, "halloween", "Dr. Doom", "Доктор Дуум", "Доктор Дум"],
  ["grim-reaper-statue", 2209587, "halloween", "Grim Reaper Statue", "Статуетка Смърт с коса", "Статуэтка Жнеца", "decor"],
  // Animals
  ["cat", 2666727, "animals", "Cat", "Коте", "Котик"],
  ["dog", 2731295, "animals", "Dog", "Кученце", "Пёсик"],
  ["fox", 2721883, "animals", "Fox", "Лисичка", "Лисичка"],
  ["raccoon", 3210281, "animals", "Raccoon", "Миеща мечка", "Енот"],
  ["squirrel", 2805497, "animals", "Squirrel", "Катеричка", "Белочка"],
  ["owl", 2881578, "animals", "Owl", "Бухалче", "Совёнок"],
  ["penguin", 2823505, "animals", "Penguin", "Пингвин", "Пингвин"],
  ["panda", 2922368, "animals", "Panda", "Панда", "Панда"],
  ["koala", 2712761, "animals", "Koala", "Коала", "Коала"],
  ["capybara", 2583844, "animals", "Capybara", "Капибара", "Капибара"],
  ["axolotl", 2690534, "animals", "Axolotl", "Аксолотъл", "Аксолотль"],
  ["dragon", 2716305, "animals", "Dragon", "Драконче", "Дракончик"],
  ["triceratops", 2672759, "animals", "Triceratops", "Трицератопс", "Трицератопс"],
  ["turtle", 2776672, "animals", "Turtle", "Костенурка", "Черепаха"],
  ["frog", 2773669, "animals", "Frog", "Жабка", "Лягушонок"],
  ["duck", 2818431, "animals", "Duck", "Патенце", "Утёнок"],
  ["goose", 2782172, "animals", "Goose", "Гъска", "Гусь"],
  ["chicken", 2577131, "animals", "Chicken", "Пиленце", "Курочка"],
  ["pig", 2622406, "animals", "Piglet", "Прасенце", "Поросёнок"],
  ["cow", 2678949, "animals", "Cow", "Кравичка", "Коровка"],
  ["highland-cow", 3022895, "animals", "Highland Cow", "Шотландска крава", "Хайлендская корова"],
  ["sheep", 3084898, "animals", "Sheep", "Овчица", "Овечка"],
  ["goat", 2983886, "animals", "Goat", "Козле", "Козлик"],
  ["llama", 3004008, "animals", "Llama", "Лама", "Лама"],
  ["horse", 2801219, "animals", "Horse", "Конче", "Лошадка"],
  ["elephant", 2959589, "animals", "Elephant", "Слонче", "Слонёнок"],
  ["giraffe", 3157204, "animals", "Giraffe", "Жираф", "Жираф"],
  ["rhino", 3165404, "animals", "Rhino", "Носорог", "Носорог"],
  ["hippo", 2653141, "animals", "Hippo", "Хипопотам", "Бегемотик"],
  ["monkey", 3137896, "animals", "Monkey", "Маймунка", "Обезьянка"],
  ["beaver", 2630243, "animals", "Beaver", "Бобър", "Бобёр"],
  ["platypus", 2830620, "animals", "Platypus", "Птицечовка", "Утконос"],
  ["mouse", 2861678, "animals", "Mouse", "Мишле", "Мышка"],
  ["bear-mom", 2761022, "animals", "Mama Bear", "Мама мечка", "Мама-медведица"],
  ["bear-heart", 2842876, "animals", "Bear with a Heart", "Мече със сърце", "Мишка с сердечком"],
  ["exotic-cat", 3011780, "animals", "Exotic Cat", "Екзотична котка", "Экзотическая кошка"],
  ["pug", 2753010, "animals", "Pug", "Мопс", "Мопс"],
  ["french-bulldog", 2748437, "animals", "French Bulldog", "Френски булдог", "Французский бульдог"],
  ["boston-terrier", 3030380, "animals", "Boston Terrier", "Бостън териер", "Бостон-терьер"],
  ["chameleon", 2852255, "animals", "Chameleon", "Хамелеон", "Хамелеон"],
  ["snail", 2930381, "animals", "Snail", "Охлювче", "Улитка"],
  ["worm", 3052985, "animals", "Worm", "Червейче", "Червячок"],
  ["spider", 3116812, "animals", "Spider", "Паяче", "Паучок"],
  ["crab", 3088148, "animals", "Crab", "Раче", "Крабик"],
  ["octopus", 2657841, "animals", "Octopus", "Октопод", "Осьминог"],
  ["jellyfish", 3070382, "animals", "Jellyfish", "Медуза", "Медуза"],
  ["shark", 2939657, "animals", "Shark", "Акула", "Акула"],
  ["pufferfish", 2994396, "animals", "Pufferfish", "Риба балон", "Рыба-фугу"],
  ["blobfish", 2739910, "animals", "Blobfish", "Риба капка", "Рыба-капля"],
  ["flamingo", 2925760, "animals", "Flamingo", "Фламинго", "Фламинго"],
  ["moai", 2965416, "animals", "Moai Head", "Моаи", "Моаи"],
  ["flexi-chameleon", 2871463, "animals", "Flexi Chameleon", "Гъвкав хамелеон", "Гибкий хамелеон", "flexi"],
  ["flexi-goose", 2787210, "animals", "Mini Flexi Goose", "Мини гъвкава гъска", "Мини-гусь гибкий", "flexi"],
  ["flexi-octopus", 2764781, "animals", "Mini Flexi Octopus", "Мини гъвкав октопод", "Мини-осьминог гибкий", "flexi"],
  ["flexi-dog", 2735756, "animals", "Mini Flexi Dog", "Мини гъвкаво кученце", "Мини-пёсик гибкий", "flexi"],
  ["flexi-cat", 2727388, "animals", "Mini Flexi Cat", "Мини гъвкаво коте", "Мини-котик гибкий", "flexi"],
  ["flexi-snake", 2643942, "animals", "Flexi Baby Snake", "Гъвкаво змийче", "Гибкая змейка", "flexi"],
  ["flexi-brontosaurus", 2400509, "animals", "Flexi Brontosaurus", "Гъвкав бронтозавър", "Гибкий бронтозавр", "articulated"],
  ["flexi-snake-long", 2178318, "animals", "Flexi Snake", "Гъвкава змия", "Гибкая змея", "articulated"],
  ["cute-swan", 2197903, "animals", "Cute Swan", "Лебедче", "Лебедь", "decor"],
  // Sculptural decor
  ["spiral-butterfly", 2794857, "decor", "Spiral Butterfly", "Спирална пеперуда", "Спиральная бабочка", "decor"],
  ["spiral-wolf", 2646683, "decor", "Spiral Wolf", "Спирален вълк", "Спиральный волк", "decor"],
  ["spiral-phoenix", 2635492, "decor", "Spiral Phoenix", "Спирален феникс", "Спиральный феникс", "decor"],
  ["twisted-rose", 2501368, "decor", "Twisted Rose", "Спирална роза", "Спиральная роза", "decor"],
  ["twisted-lily", 2516043, "decor", "Twisted Lily", "Спирална лилия", "Спиральная лилия", "decor"],
  ["spiral-tulip", 2486605, "decor", "Spiral Tulip", "Спирално лале", "Спиральный тюльпан", "decor"],
  ["spiral-daisy", 2595074, "decor", "Twisted Daisy", "Спирална маргаритка", "Спиральная ромашка", "decor"],
  ["twisted-sunflower", 2564255, "decor", "Twisted Sunflower", "Спирален слънчоглед", "Спиральный подсолнух", "decor"],
  ["calla-lily", 2545674, "decor", "Calla Lily", "Кала", "Калла", "decor"],
  ["spiral-rabbit", 2460245, "decor", "Spiral Rabbit", "Спирален заек", "Спиральный кролик", "decor"],
  ["line-rabbit", 2477819, "decor", "Line Rabbit", "Линеен заек", "Кролик из линий", "decor"],
  ["minimal-rabbit", 2477801, "decor", "Minimalist Rabbit", "Минималистичен заек", "Минималистичный кролик", "decor"],
  ["box-butterfly", 2214389, "decor", "Butterfly in a Box", "Пеперуда в кутия", "Бабочка в рамке", "decor"],
  ["deer-decor", 2203705, "decor", "Deer Decor", "Декоративен елен", "Декоративный олень", "decor"],
  ["lowpoly-doberman", 2349476, "decor", "Low-poly Doberman", "Нискополигонален доберман", "Низкополигональный доберман", "decor"],
  ["dino-cave", 2359736, "decor", "Dino Cave", "Пещера на динозаври", "Пещера динозавров", "decor"],
  ["ice-cave", 2333849, "decor", "Ice Cave", "Ледена пещера", "Ледяная пещера", "decor"],
  ["orange-cave", 2315980, "decor", "Orange Cave Shelter", "Оранжева пещерка", "Оранжевая пещерка-укрытие", "decor"],
  // Small gifts
  ["floating-heart-keychain", 2345906, "gifts", "Floating Heart Keychain", "Ключодържател с плаващо сърце", "Брелок с парящим сердцем", "gift"],
  ["heartbeat-keychain", 2312055, "gifts", "Heartbeat Keychain", "Ключодържател «Сърдечен ритъм»", "Брелок «Сердцебиение»", "gift"],
  ["ghosts-in-love", 2269628, "gifts", "Ghosts in Love", "Влюбени призраци", "Влюблённые привидения", "decor"],
  ["double-bowl", 2333542, "gifts", "Double Bowl", "Двойна купичка", "Двойная пиала", "gift"],
  // Kept only in admin (hidden on the site, his word 13.12): no Easter section any more.
  ["easter-bunny", 2557520, "animals", "Easter Bunny", "Великденско зайче", "Пасхальный зайчик"],
];

// Exact model titles as the designer publishes them on MakerWorld (shown on the cards).
const MW_TITLES: Record<number, string> = {
  3867304: "Goofy Series –SANTA HAT Moving eyes NO AMS NO GLUE",
  3844501: "Goofy series – CHRISTMAS STAR Movable Eyes NOAMS",
  3797213: "Goofy series DR. DOOM Movable Eyes",
  3804011: "Goofy series – WREATH Movable Eyes NOAMS NOGLUE",
  3768418: "Goofy series NUTCRACKER Movable Eyes NOAMS NOGLUE",
  3726417: "Goofy series – SANTA Movable Eyes NO AMS",
  3751390: "Goofy series – RUDOLPF reindeer Movable Eyes NOAMS",
  3646040: "Goofy series – CHRISTMAS TREE Movable Eyes NOAMS",
  3655378: "Goofy series – SNOWMAN Movable Eyes NOAMS",
  3665067: "Goofy series – GINGERBREAD MAN Movable Eyes NOAMS",
  3627549: "Goofy series – CANDY CANE Movable Eyes NOAMS",
  3612851: "Goofy series – BAUBLE Movable Eyes NOAMS CHRISTMAS",
  3709459: "Goofy series – BAUBLE #2 Movable Eyes NOAMS",
  3760406: "Goofy series – BAUBLE #3 Movable Eyes NOAMS",
  3678255: "Goofy series – PRESENT #1 Movable Eyes NOAMS",
  3684712: "Goofy series – PRESENT #2 Movable Eyes NOAMS",
  3740896: "Goofy series – HOT CHOCOLATE Movable Eyes NO AMS",
  3579899: "Goofy series – PINECONE Movable Eyes NO AMS",
  3564655: "Goofy series – LITTLE FAWN Movable Eyes NOAMS",
  3538083: "Goofy series – HEDGEHOG Movable Eyes NOAMS",
  3585795: "Goofy series – CHESTNUT Movable Eyes NO AMS",
  3548740: "Goofy series – MUSHROOM Movable Eyes NOAMS",
  3523336: "Goofy series – ACORN Movable Eyes NOAMS",
  3521961: "Goofy series – LEAF Movable Eyes NOAMS",
  3506238: "Goofy series – TURKEY Movable Eyes NOAMS",
  3592427: "Goofy series – ROAST TURKEY Movable Eyes NO AMS",
  3606507: "Goofy series – PIGEON Movable Eyes NO AMS",
  3253910: "Goofy series– PUMPKIN Movable Eyes NOAMS HALLOWEEN",
  3262485: "Goofy series– GHOST Movable Eyes NOAMS HALLOWEEN",
  3325996: "Goofy series– WITCH Movable Eyes NOAMS Halloween",
  3482680: "Goofy series–WITCH HAT Movable NO AMS",
  3340468: "Goofy series – BLACK CAT Movable Eyes NO AMS",
  3312516: "Goofy series– BAT Movable Eyes NOAMS Halloween",
  3303178: "Goofy series– VAMPIRE Movable Eyes NOAMS Halloween",
  3289516: "Goofy series– SKELETON Movable Eyes NO AMS",
  3280524: "Goofy series– MUMMY Movable Eyes NO AMS halloween",
  3407411: "Goofy series – ZOMBIE Movable Eyes NO AMS",
  3378012: "Goofy series – WEREWOLF Movable Eyes NO AMS",
  3350737: "Goofy series – GRIM REAPER Movable Eyes NO AMS",
  3360391: "Goofy series – CANDLE Movable Eyes NOAMS halloween",
  3440103: "Goofy series– SCARECROW Movable NO AMS halloween",
  3451610: "Goofy series– GRAVESTONES Movable NO AMS halloween",
  2209587: "Grim reaper",
  2666727: "Goofy series – CAT Movable Eyes NOAMS",
  2731295: "Goofy series – DOG Movable Eyes NOAMS",
  2721883: "Goofy series – FOXIE Movable Eyes NOAMS",
  3210281: "Goofy series – RACCOON Movable Eyes NO AMS",
  2805497: "Goofy series – SQUIRREL Movable Eyes NOAMS",
  2881578: "Goofy series – OWL Movable Eyes NOAMS",
  2823505: "Goofy series – PENGUIN Movable Eyes NOAMS",
  2922368: "Goofy series – PANDA Movable Eyes NOAMS",
  2712761: "Goofy series – KOALA Movable Eyes NOAMS",
  2583844: "GOOFY SERIES – CAPYBARA! Movable Eyes NOAMS",
  2690534: "Goofy series – AXOLOTL Movable Eyes NOAMS",
  2716305: "Goofy series – Dragon Movable Eyes NOAMS",
  2672759: "Goofy series – TRICERATOPS Movable Eyes NOAMS",
  2776672: "Goofy series – TURTLE Movable Eyes NOAMS",
  2773669: "Goofy series – FROG Movable Eyes NOAMS",
  2818431: "Goofy series – DUCK Movable Eyes NOAMS",
  2782172: "Goofy series – GOOSE Movable Eyes NOAMS",
  2577131: "GOOFY SERIES – CHICKEN! (Movable Eyes)",
  2622406: "Goofy Series – Pig Cute & Goofy",
  2678949: "Goofy series – COW Movable Eyes NOAMS",
  3022895: "Goofy series – HIGHLAND COW Movable Eyes NOAMS",
  3084898: "Goofy series – SHEEP Movable Eyes NOAMS",
  2983886: "Goofy series – GOAT Movable Eyes NOAMS",
  3004008: "Goofy series – LAMA Movable Eyes NOAMS",
  2801219: "Goofy series – HORSE Movable Eyes NOAMS",
  2959589: "Goofy series – ELEPHANT Movable Eyes NOAMS",
  3157204: "Goofy series – GIRAFFE Movable Eyes NO AMS",
  3165404: "Goofy series – RHINO Movable Eyes NO AMS",
  2653141: "Goofy serier – HIPPO Movable Eyes NOAMS",
  3137896: "Goofy series – MONKEY Movable Eyes NOAMS",
  2630243: "GOOFY SERIES – BEAVER Movable Eyes NOAMS",
  2830620: "Goofy series – PLATYPUS Movable Eyes NOAMS",
  2861678: "Goofy series – MOUSE Movable Eyes NOAMS",
  2761022: "Goofy series – BEAR MOM Movable Eyes NOAMS",
  2842876: "Goofy series – BEAR heart Movable Eyes NOAMS",
  3011780: "Goofy series – EXOTIC CAT Movable Eyes NOAMS",
  2753010: "Goofy series – PUGGY Movable Eyes NOAMS",
  2748437: "Goofy series – FRENCHIE Movable Eyes NOAMS",
  3030380: "Goofy series – BOSTON TERRIER Movable Eyes NOAMS",
  2852255: "Goofy series – CHAMELEON Movable Eyes NOAMS",
  2930381: "Goofy series – SNAIL Movable Eyes NOAMS",
  3052985: "Goofy series – WORM Movable Eyes NOAMS",
  3116812: "Goofy series – SPIDER Movable Eyes NOAMS",
  3088148: "Goofy series – CRAB Movable Eyes NOAMS",
  2657841: "GOOFY SERIES – OCTOPUS Movable Eyes NOAMS",
  3070382: "Goofy series – JELLYFISH Movable Eyes NOAMS",
  2939657: "Goofy series – SHARK Movable Eyes NOAMS",
  2994396: "Goofy series – PUFFERFISH Movable Eyes NOAMS",
  2739910: "Goofy series – BLOBFISH Movable Eyes NOAMS",
  2925760: "Goofy series – FLAMINGO Movable Eyes NOAMS",
  2965416: "Goofy series – MOAI Movable Eyes NOAMS",
  2871463: "Goofy Flexi series – CHAMELEON flexi, Movable Eyes",
  2787210: "Mini Goofy series – GOOSE flexi, Movable Eyes",
  2764781: "Mini Goofy series – OCTOPUS flexi, Movable Eyes",
  2735756: "Mini Goofy series – DOG flexi, Movable Eyes",
  2727388: "Mini Goofy series – CAT flexi, Movable Eyes",
  2643942: "GOOFY BABY SNAKE – Cute Version Flexi Movable Eyes",
  2400509: "Cute Brontosaurus Dinosaur Flexi Dino Articulated",
  2178318: "Flexi Snake",
  2197903: "Cute swan",
  2794857: "Spiral Butterfly Decor – Elegant Sculptural",
  2646683: "Spiral Wolf Decor – Elegant Sculptural",
  2635492: "Spiral Phoenix Decor – Elegant Sculptural",
  2501368: "Twisted Rose Sculpture – Elegant 3D Printed Flower",
  2516043: "Twisted Lily Sculpture - Elegant Spiral Flower",
  2486605: "Spiral Tulip Flower Easy Print Decorative",
  2595074: "Spiral Daisy Sculpture Twisted Flower",
  2564255: "Twisted Sunflower Sculpture – Elegant 3D Print",
  2545674: "Elegant Calla Lily – Decor Easy Print NoSuport",
  2460245: "Elegant Spiral Rabbit",
  2477819: "Minimalist Line Rabbit Sculpture",
  2477801: "Minimalist Rabbit Sculpture decor",
  2214389: "BOX BUTTERFLY",
  2203705: "Deer decor",
  2349476: "Low poly dog doberman",
  2359736: "Dino Cave – Dinosaur Hideout (NO AMS)",
  2333849: "Ice cave",
  2315980: "Orange Cave – 3D Printable Animal Shelter",
  2345906: "Floating Heart Keychain",
  2312055: "Heartbeat LOVE Keychain – Easy 3D Print",
  2269628: "Ghosts in love (Valentine's Day)",
  2333542: "Double bowl",
  2557520: "Goofy Easter Bunny with Movable Eyes",
};

// Printing notes in the designer's titles (AMS, supports, glue, "easy print") mean nothing to a buyer.
const PRINT_NOTES =
  /\(\s*no\s*supports?\s*\)|\(\s*no\s*ams\s*\)|\bno\s*ams\b|\bnoams\b|\bnoglue\b|\bno\s*glue\b|\bno\s*supp?orts?\b|\bnosupp?ort\b|[-–]?\s*easy\s*(3d\s*)?print\b|\b3d\s*print(ed|able)?\b/gi;
export const cleanTitle = (t: string) =>
  t
    .replace(PRINT_NOTES, " ")
    .replace(/\s*[-–]\s*$/, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,)])/g, "$1")
    .trim();

// Extra default photos (and a .mp4 video) after the cover (owner's word 13.12.2026; MakerWorld gallery, logo removed).
const EXTRA_IMAGES: Record<string, string[]> = {
  hedgehog: ["/products/hedgehog-2.webp", "/products/hedgehog-3.webp", "/products/hedgehog-4.webp", "/products/hedgehog-5.webp", "/products/hedgehog-6.webp", "/products/hedgehog-7.webp", "/products/hedgehog-8.webp", "/products/hedgehog-9.webp", "/products/hedgehog-10.webp"],
  wreath: ["/products/wreath-video.mp4", "/products/wreath-2.webp", "/products/wreath-3.webp", "/products/wreath-4.webp", "/products/wreath-5.webp", "/products/wreath-6.webp", "/products/wreath-7.webp", "/products/wreath-8.webp", "/products/wreath-9.webp", "/products/wreath-10.webp", "/products/wreath-11.webp", "/products/wreath-12.webp"],
  "dr-doom": ["/products/dr-doom-video.mp4", "/products/dr-doom-2.webp", "/products/dr-doom-6.webp", "/products/dr-doom-8.webp", "/products/dr-doom-9.webp", "/products/dr-doom-10.webp", "/products/dr-doom-11.webp", "/products/dr-doom-7.webp", "/products/dr-doom-3.webp", "/products/dr-doom-4.webp", "/products/dr-doom-5.webp", "/products/dr-doom-12.webp"],
  "christmas-star": ["/products/christmas-star-video.mp4", "/products/christmas-star-2.webp", "/products/christmas-star-3.webp", "/products/christmas-star-4.webp", "/products/christmas-star-5.webp", "/products/christmas-star-6.webp", "/products/christmas-star-7.webp", "/products/christmas-star-8.webp", "/products/christmas-star-9.webp"],
  "santa-hat": ["/products/santa-hat-video.mp4", "/products/santa-hat-2.webp", "/products/santa-hat-3.webp", "/products/santa-hat-4.webp", "/products/santa-hat-5.webp", "/products/santa-hat-6.webp", "/products/santa-hat-7.webp"],
  flamingo: ["/products/flamingo-2.webp", "/products/flamingo-3.webp", "/products/flamingo-4.webp", "/products/flamingo-5.webp", "/products/flamingo-6.webp", "/products/flamingo-7.webp", "/products/flamingo-8.webp", "/products/flamingo-9.webp", "/products/flamingo-10.webp", "/products/flamingo-11.webp"],
};
/** A gallery entry that is a video; its poster is the same path with .webp. */
export const isVideo = (src: string) => /\.mp4$/i.test(src);
export const posterOf = (src: string) => src.replace(/\.mp4$/i, ".webp");

/** Standard sizes (owner's choice 11.12.2026): 5 / 10 / 15 cm at 5 / 10 / 15 EUR. Same table in n8n [76] «Validate Order». */
export const STANDARD_SIZES: SizeOption[] = [5, 10, 15].map((n) => ({ size: n, price: n }));

/**
 * "Popular" section (owner's word 21.12.2026): these by default, changed per product in the admin panel. A piece
 * keeps its own section too, so the Christmas 3 + 1 promo still counts it. These come first, in this order.
 */
export const POPULAR: string[] = ["christmas-star", "santa-hat", "flamingo"];

const LICENSED: Product[] = ROWS.map(([id, mw, category, en, bg, ru, kind]) => ({
  id,
  mw,
  category,
  title: cleanTitle(MW_TITLES[mw] ?? en),
  name: { en, bg, ru },
  kind: kind ?? "goofy",
  price: null,
  description: "",
  images: [`/products/${id}.webp`, ...(EXTRA_IMAGES[id] ?? [])],
  hidden: false,
  stock: "",
  stockQty: null,
  sizes: STANDARD_SIZES,
  popular: POPULAR.includes(id),
}));

/**
 * "Heroes" section (owner's word 23.12.2026): 20 empty pieces that the owner fills in himself in the admin panel.
 * They stay hidden until he switches "hidden" off there. The same ids are listed in n8n [77 SHOP] and [76 SHOP].
 */
const HERO_SLOTS = 20;
const HEROES: Product[] = Array.from({ length: HERO_SLOTS }, (_, i) => ({
  id: `hero-${i + 1}`,
  mw: 0,
  category: "heroes",
  title: "",
  name: { en: `Hero ${i + 1}`, bg: `Герой ${i + 1}`, ru: `Герой ${i + 1}` },
  kind: "figure",
  price: null,
  description: "",
  images: [],
  hidden: true,
  stock: "",
  stockQty: null,
  sizes: STANDARD_SIZES,
  popular: false,
}));
/** A piece the owner added in the admin panel: it lives in the database only (server/catalog.sql). */
export const isAdded = (id: string) => id.startsWith("p-");
export const addedProduct = (id: string): Product => ({
  id,
  mw: 0,
  category: "",
  title: "",
  name: { en: "New product", bg: "Нов продукт", ru: "Новый товар" },
  kind: "figure",
  price: null,
  description: "",
  images: [],
  hidden: true,
  stock: "",
  stockQty: null,
  sizes: STANDARD_SIZES,
  popular: false,
});
/** An empty piece for the owner to fill in: it has no text or photo of its own. */
export const isBlank = (p: Product) => p.kind === "figure";

export const PRODUCTS: Product[] = [...LICENSED, ...HEROES];

export const CATEGORIES: BuiltinCategory[] = ["christmas", "winter", "autumn", "halloween", "animals", "heroes", "decor", "gifts"];

export const DESIGNER = { name: "AGo3D", url: "https://makerworld.com/@Adamuss" };

/**
 * Owner's description text for one language. The admin stores either one plain text (all languages)
 * or JSON {"en": "...", "bg": "..."} when the texts differ per language. Empty = the site's standard text.
 */
export const descFor = (raw: string | null | undefined, lang: string): string => {
  const s = (raw ?? "").trim();
  if (!s) return "";
  if (s.startsWith("{")) {
    try {
      const o = JSON.parse(s) as Record<string, unknown>;
      if (o && typeof o === "object") return String(o[lang] ?? o.en ?? o.bg ?? "").trim();
    } catch {
      /* plain text that starts with "{" */
    }
  }
  return s;
};

/**
 * Christmas promo (owner's word 10.12.2026): for every 3 pieces from the Christmas collection the buyer gets
 * +1 mystery gift of our choice, free. The server ([76] «Check Stock») adds the same line to the order.
 */
export const PROMO_EVERY = 3;
export const promoCount = (lines: { product: Product; qty: number }[]) =>
  lines.filter((l) => l.product.category === "christmas").reduce((s, l) => s + l.qty, 0);

/** The chosen size if the product has it, else 10 cm, else its first size. */
export const pickSize = (p: Product, wanted?: number): SizeOption =>
  p.sizes.find((s) => s.size === wanted) ?? p.sizes.find((s) => s.size === 10) ?? p.sizes[0];
