import { isVideo, posterOf, type Category, type Product } from "@/data/products";

// Product photo from the admin panel, or an illustrated stand-in until one is uploaded.
const EMOJI: Record<string, string> = {
  nutcracker: "💂", santa: "🎅", reindeer: "🦌", "christmas-tree": "🎄", snowman: "⛄", "gingerbread-man": "🍪",
  "candy-cane": "🍭", bauble: "🔴", "bauble-2": "🟢", "bauble-3": "🟡", "present-1": "🎁", "present-2": "🎁",
  "hot-chocolate": "☕", pinecone: "🌲", "little-fawn": "🦌", hedgehog: "🦔", chestnut: "🌰", mushroom: "🍄",
  acorn: "🌰", leaf: "🍁", turkey: "🦃", "roast-turkey": "🍗", pigeon: "🕊️", pumpkin: "🎃", ghost: "👻",
  witch: "🧙", "witch-hat": "🧙", "black-cat": "🐈‍⬛", bat: "🦇", vampire: "🧛", skeleton: "💀", mummy: "🧟",
  zombie: "🧟", werewolf: "🐺", "grim-reaper": "💀", candle: "🕯️", scarecrow: "🌾", gravestones: "🪦",
  cat: "🐱", dog: "🐶", fox: "🦊", raccoon: "🦝", squirrel: "🐿️", owl: "🦉", penguin: "🐧", panda: "🐼",
  koala: "🐨", capybara: "🦫", axolotl: "🦎", dragon: "🐉", triceratops: "🦕", turtle: "🐢", frog: "🐸",
  duck: "🦆", goose: "🪿", chicken: "🐔", pig: "🐷", cow: "🐮", "highland-cow": "🐂", sheep: "🐑", goat: "🐐",
  llama: "🦙", horse: "🐴", elephant: "🐘", giraffe: "🦒", rhino: "🦏", hippo: "🦛", monkey: "🐵", beaver: "🦫",
  platypus: "🦆", mouse: "🐭", "bear-mom": "🐻", "bear-heart": "🧸", "exotic-cat": "😺", pug: "🐶",
  "french-bulldog": "🐶", "boston-terrier": "🐶", chameleon: "🦎", snail: "🐌", worm: "🪱", spider: "🕷️",
  crab: "🦀", octopus: "🐙", jellyfish: "🪼", shark: "🦈", pufferfish: "🐡", blobfish: "🐟", flamingo: "🦩",
  moai: "🗿", "flexi-chameleon": "🦎", "flexi-goose": "🪿", "flexi-octopus": "🐙", "flexi-dog": "🐕",
  "flexi-cat": "🐈", "flexi-snake": "🐍", "spiral-butterfly": "🦋", "spiral-wolf": "🐺", "spiral-phoenix": "🔥",
  "twisted-rose": "🌹", "twisted-lily": "🌸", "spiral-tulip": "🌷", "spiral-daisy": "🌼", "twisted-sunflower": "🌻",
  "calla-lily": "🤍", "spiral-rabbit": "🐇", "line-rabbit": "🐇", "minimal-rabbit": "🐇", "easter-bunny": "🐰",
  "sleeping-bunny-egg": "🥚", "sleeping-bunny": "🐰", "spiral-egg": "🥚", "cute-bunny": "🐰", "crystal-bunny": "💎",
  "bunny-egg-silhouette": "🥚", "bunny-egg-silhouette-classic": "🥚", "grim-reaper-statue": "💀",
  "flexi-brontosaurus": "🦕", "flexi-snake-long": "🐍", "cute-swan": "🦢", "box-butterfly": "🦋", "deer-decor": "🦌",
  "lowpoly-doberman": "🐕", "dino-cave": "🦖", "ice-cave": "🧊", "orange-cave": "🪨", "floating-heart-keychain": "💖",
  "heartbeat-keychain": "💓", "ghosts-in-love": "💕", "double-bowl": "🥣",
};

const BG: Record<Category, [string, string]> = {
  christmas: ["#b3202a", "#6e0f17"],
  winter: ["#2f6f8f", "#173a4d"],
  autumn: ["#c8692a", "#7a3412"],
  halloween: ["#4a2a6b", "#1d1030"],
  animals: ["#2f7d4f", "#174029"],
  decor: ["#9b7a3c", "#4d3a17"],
  gifts: ["#c0396b", "#6b1636"],
  easter: ["#d98aa6", "#7f4a8c"],
};

const ProductArt = ({ product, src }: { product: Product; src?: string }) => {
  const photo = src ?? product.images[0];
  if (photo && isVideo(photo)) {
    const poster = posterOf(photo);
    return (
      <div className="relative h-full w-full overflow-hidden bg-white">
        <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
        <video src={photo} poster={poster} autoPlay muted loop playsInline className="relative h-full w-full object-contain" aria-label={product.title} />
      </div>
    );
  }
  if (photo) {
    // Whole photo, never cropped: any other aspect ratio is letterboxed over a blurred copy of itself.
    return (
      <div className="relative h-full w-full overflow-hidden bg-white">
        <img src={photo} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
        <img src={photo} alt={product.title} loading="lazy" decoding="async" className="relative h-full w-full object-contain" />
      </div>
    );
  }
  const [a, b] = BG[product.category];
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: `radial-gradient(circle at 50% 35%, ${a}, ${b})` }} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
        {[12, 30, 47, 66, 83, 22, 58, 90, 8, 40, 74].map((x, i) => (
          <circle key={i} cx={x} cy={(i * 37) % 100} r={i % 3 === 0 ? 1.4 : 0.9} fill="#fff" />
        ))}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-6xl drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)] select-none">
        {EMOJI[product.id] ?? "✨"}
      </div>
    </div>
  );
};

export default ProductArt;
