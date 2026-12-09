// Alessandro Studio catalogue.
//
// Every piece is printed by us from a design by AGo3D (MakerWorld @Adamuss).
// Selling prints of these designs needs the designer's MakerWorld Commercial
// License: keep SHOP_OPEN in shop.ts false until it is in place.
//
// Designs built on someone else's characters (films, games, cartoons, sports
// trademarks) are NOT in this list on purpose: no licence lets us sell them.
//
// price: EUR per piece; null = not set yet (card shows "price soon", cannot be ordered).
// photo: our own photo of the printed piece under /public/products/; empty = illustrated placeholder.

export type Category = "christmas" | "winter" | "autumn" | "halloween" | "animals" | "decor" | "gifts" | "easter";

export interface Product {
  id: string;
  /** MakerWorld model id of the design (for the licence record and attribution). */
  mw: number;
  category: Category;
  name: { en: string; bg: string; ru: string };
  /** Flexi = articulated body; decor = sculptural single-colour piece. */
  kind: "goofy" | "flexi" | "articulated" | "decor" | "gift";
  price: number | null;
  photo: string;
}

type Row = [id: string, mw: number, category: Category, en: string, bg: string, ru: string, kind?: Product["kind"]];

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
  ["present-1", 3678255, "christmas", "Gift Box No. 1", "Подарък №1", "Подарок №1"],
  ["present-2", 3684712, "christmas", "Gift Box No. 2", "Подарък №2", "Подарок №2"],
  ["hot-chocolate", 3740896, "christmas", "Hot Chocolate Mug", "Чаша горещ шоколад", "Кружка какао"],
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
  // Easter
  ["easter-bunny", 2557520, "easter", "Easter Bunny", "Великденско зайче", "Пасхальный зайчик"],
  ["sleeping-bunny-egg", 2611945, "easter", "Sleeping Bunny with Egg", "Спящо зайче с яйце", "Спящий зайчик с яйцом", "decor"],
  ["sleeping-bunny", 2568795, "easter", "Sleeping Bunny", "Спящо зайче", "Спящий зайчик", "decor"],
  ["spiral-egg", 2611849, "easter", "Spiral Easter Egg", "Спирално великденско яйце", "Спиральное пасхальное яйцо", "decor"],
  ["cute-bunny", 2537236, "easter", "Cute Bunny", "Сладко зайче", "Милый зайчик", "decor"],
  ["crystal-bunny", 2490176, "easter", "Crystal Bunny", "Кристално зайче", "Кристальный зайчик", "decor"],
  ["bunny-egg-silhouette", 2453317, "easter", "Bunny Egg Silhouette", "Яйце със силует на заек", "Яйцо с силуэтом зайца", "decor"],
  ["bunny-egg-silhouette-classic", 2451531, "easter", "Bunny Egg Silhouette Classic", "Яйце със силует на заек (класика)", "Яйцо с силуэтом зайца (классика)", "decor"],
];

export const PRODUCTS: Product[] = ROWS.map(([id, mw, category, en, bg, ru, kind]) => ({
  id,
  mw,
  category,
  name: { en, bg, ru },
  kind: kind ?? "goofy",
  price: null,
  photo: "",
}));

export const CATEGORIES: Category[] = ["christmas", "winter", "autumn", "halloween", "animals", "decor", "gifts", "easter"];

export const DESIGNER = { name: "AGo3D", url: "https://makerworld.com/@Adamuss" };
