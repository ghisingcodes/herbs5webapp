const fs = require("fs");

/* =========================
   Config
========================= */

const sizes = ["전체", "10cm", "15cm", "18cm", "21cm", "24cm", "30cm", "특대전체"];
const sunlightOptions = ["Full Sun", "Semi-Sunny", "Partial Shade", "Shade"];
const waterOptions = ["daily", "weekly", "biweekly"];
const difficultyOptions = ["Easy", "Normal"];
const winterOptions = ["됨", "안됨", "경상도 월동", "제주도 월동"];

const plantNames = [
  "로즈마리","라벤더","민트","바질","타임","세이지","오레가노",
  "알로에","몬스테라","산세베리아","고무나무","스킨답서스",
  "아이비","유칼립투스","레몬그라스","스테비아","딜","차이브",
  "코리앤더","루꼴라","케일","상추","치커리","청경채"
];

const adjectives = [
  "프리미엄","그린","내추럴","와일드","오가닉","미니","대형",
  "실내용","야외용","고급","희귀","인기","베스트","추천"
];

const imagePool = [
  "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0",
  "https://images.unsplash.com/photo-1501004318641-b39e6451bec6",
  "https://images.unsplash.com/photo-1585325701954-dc6e1b62f0d1",
  "https://images.unsplash.com/photo-1628771065518-0d82f1938462",
  "https://images.unsplash.com/photo-1592928302636-c83cf1e1c887",
  "https://images.unsplash.com/photo-1604908177522-0405c9d0b0a1"
];

/* =========================
   Helpers
========================= */

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randBool = () => Math.random() > 0.5;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateId = () =>
  Math.random().toString(36).substring(2, 12) +
  Math.random().toString(36).substring(2, 6);

const randomName = (index) =>
  `${rand(adjectives)} ${rand(plantNames)} ${index}`;

const randomDateWithin2Weeks = () => {
  const now = new Date();
  const past = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  return new Date(randInt(past.getTime(), now.getTime()));
};

/* =========================
   Generator (UPDATED)
========================= */

function generateProduct(index) {
  const name = randomName(index);
  const createdAtDate = randomDateWithin2Weeks();

  return {
    product: {
      id: generateId(),

      // ✅ IMPORTANT (used in frontend + API)
      product: name,

      price: randInt(5000, 30000),
      size: rand(sizes),

      recommended: Math.random() > 0.7,

      // ✅ FIXED ENUM
      soldout: Math.random() > 0.9 ? "soldout" : "available",

      // ✅ FIXED FIELD (urls instead of images)
      urls: Array.from({ length: randInt(2, 4) }).map(() => rand(imagePool)),

      // ✅ timestamps (number)
      createdAt: createdAtDate.getTime(),
      updatedAt: createdAtDate.getTime()
    },

    detail: {
      // ⚠️ will be overwritten in API but still useful
      product: name,

      sunlight: rand(sunlightOptions),
      waterNeeds: rand(waterOptions),
      fragrance: randBool(),
      difficulty: rand(difficultyOptions),
      wintering: rand(winterOptions),

      floweringPeriod: `${randInt(3, 6)}~${randInt(7, 11)}월`,
      edible: randBool(),

      description:
        `${name}은(는) 자동 생성된 허브/관엽 식물입니다. ` +
        `관리 난이도는 ${rand(difficultyOptions)}이며 다양한 환경에서도 잘 자랍니다. ` +
        `초보자부터 전문가까지 모두 키우기 좋은 식물입니다.`,

      // ✅ timestamps (Date)
      createdAt: createdAtDate,
      updatedAt: new Date()
    }
  };
}

/* =========================
   Bulk Generator
========================= */

const generateBulk = (count = 1000) => {
  const data = [];
  for (let i = 1; i <= count; i++) {
    data.push(generateProduct(i));
  }
  return data;
};

/* =========================
   Generate + Save
========================= */

const COUNT = 1200;

const result = generateBulk(COUNT);

fs.writeFileSync("products.json", JSON.stringify(result, null, 2));

console.log(`✅ ${COUNT} products generated -> products.json`);