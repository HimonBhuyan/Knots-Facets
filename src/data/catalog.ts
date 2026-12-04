import { Product, LookbookItem, CurrencyCode, CurrencyConfig } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { symbol: '₹', rate: 86.5, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 1.0, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' }
};

export const CATALOG: Product[] = [
  {
    id: 'kf-crochet-potli-01',
    title: 'Lavender & Cream Crochet Pearl Pouch',
    category: 'crochet',
    categoryLabel: 'Crochet Bags & Pouches',
    priceUSD: 15,
    image: '/images/products/crochet-lavender-pearl-pouch.jpg',
    galleryImages: [
      '/images/products/crochet-lavender-pearl-pouch.jpg',
      '/images/packaging_gifting.jpg'
    ],
    badge: 'Bestseller',
    material: 'Hand-Spun Combed Cotton & Faux Pearl Strap',
    description:
      'Color-blocked three-tier drawstring potli pouch crafted in cream, periwinkle, and deep plum stitches, finished with an heirloom pearl beaded wrist strap.',
    inStock: true,
    tags: ['pouch', 'bag', 'crochet', 'pearl', 'lavender', 'potli']
  },
  {
    id: 'kf-gift-pearl-amber-suite',
    title: 'Ivory Pearl & Amber Drop 3-Piece Suite',
    category: 'gifting',
    categoryLabel: 'Curated Gift Suites',
    priceUSD: 22,
    image: '/images/products/suite-pearl-amber-trio.jpg',
    galleryImages: [
      '/images/products/suite-pearl-amber-trio.jpg',
      '/images/packaging_gifting.jpg'
    ],
    badge: 'Curated Suite',
    material: 'Lustrous Pearl Beads & Amber Crystal Drops',
    description:
      'Complete matched trio featuring a pearl collar necklace, matching teardrop bracelet, and delicate crystal drop earrings ready for festive gifting.',
    inStock: true,
    tags: ['suite', 'gift', 'pearl', 'amber', 'necklace', 'bridal']
  },
  {
    id: 'kf-earrings-emerald-knot',
    title: 'Forest Emerald Knot & Teardrop Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 8,
    image: '/images/products/earrings-emerald-knot-1.jpg',
    galleryImages: [
      '/images/products/earrings-emerald-knot-1.jpg',
      '/images/products/earrings-emerald-knot-2.jpg'
    ],
    badge: 'Artisan Pick',
    material: 'Faceted Emerald Glass Beads & Gold Earwires',
    description:
      'Hand-woven emerald crystal diamond motif suspended over glossy forest-green teardrop drops on warm gold-toned hooks.',
    inStock: true,
    tags: ['earrings', 'emerald', 'green', 'crystal', 'drop']
  },
  {
    id: 'kf-crochet-rose-keychain',
    title: 'Marigold Rose Bouquet Crochet Keychain',
    category: 'crochet',
    categoryLabel: 'Crochet Accessories',
    priceUSD: 6,
    image: '/images/products/crochet-rose-keychain-1.jpg',
    galleryImages: [
      '/images/products/crochet-rose-keychain-1.jpg',
      '/images/products/crochet-rose-keychain-2.jpg',
      '/images/products/crochet-rose-keychain-3.jpg',
      '/images/products/crochet-rose-keychain-4.jpg'
    ],
    badge: 'Gift Favorite',
    material: 'Soft Milk Cotton Yarn & Stainless Steel Clasp',
    description:
      'Miniature sculpted bouquet of sunlit yellow roses nestled in scalloped cream lace wrapping and tied with a delicate white ribbon.',
    inStock: true,
    tags: ['keychain', 'crochet', 'rose', 'yellow', 'charm', 'gift']
  },
  {
    id: 'kf-bracelet-peacock',
    title: 'Peacock Iridescent Crystal Woven Bracelet',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 9,
    image: '/images/products/bracelet-peacock-1.jpg',
    galleryImages: [
      '/images/products/bracelet-peacock-1.jpg',
      '/images/products/bracelet-peacock-2.jpg',
      '/images/products/bracelet-peacock-3.jpg'
    ],
    badge: 'Studio Favorite',
    material: 'Iridescent Peacock Beads & Gold Seed Stitch',
    description:
      'Oil-slick emerald and indigo crystal pearls interlocked with metallic gold seed beads and adjustable chain extender.',
    inStock: true,
    tags: ['bracelet', 'peacock', 'iridescent', 'gold', 'crystal']
  },
  {
    id: 'kf-crochet-cherry-charm',
    title: 'Ruby Cherry Pair Crochet Bag Charm',
    category: 'crochet',
    categoryLabel: 'Crochet Accessories',
    priceUSD: 5,
    image: '/images/products/crochet-cherry-charm-1.jpg',
    galleryImages: [
      '/images/products/crochet-cherry-charm-1.jpg',
      '/images/products/crochet-cherry-charm-2.jpg',
      '/images/products/crochet-cherry-charm-3.jpg'
    ],
    badge: 'Handmade',
    material: 'Organic Cotton Yarn & Silver Keyring',
    description:
      'Playful twin crimson cherries suspended from twin hand-stitched leaf stems—lightweight accent for tote bags, keys, or pouches.',
    inStock: true,
    tags: ['cherry', 'keychain', 'bag-charm', 'crochet', 'red']
  },
  {
    id: 'kf-gift-obsidian-suite',
    title: 'Obsidian Midnight Crystal 3-Piece Suite',
    category: 'gifting',
    categoryLabel: 'Curated Gift Suites',
    priceUSD: 23,
    image: '/images/products/suite-obsidian-trio.jpg',
    galleryImages: [
      '/images/products/suite-obsidian-trio.jpg',
      '/images/packaging_gifting.jpg'
    ],
    badge: 'Signature Set',
    material: 'Jet Black Cut Glass & Non-Tarnish Hardware',
    description:
      'Dramatic evening set combining a woven jet-black faceted crystal necklace, matching drop earrings, and beaded bracelet.',
    inStock: true,
    tags: ['suite', 'black', 'obsidian', 'evening', 'gift', 'necklace']
  },
  {
    id: 'kf-necklace-rosy-vine',
    title: 'Rosy Blossom & Olive Vine Bead Necklace',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 14,
    image: '/images/products/necklace-rosy-vine-1.jpg',
    galleryImages: [
      '/images/products/necklace-rosy-vine-1.jpg',
      '/images/products/necklace-rosy-vine-2.jpg'
    ],
    badge: 'Botanical',
    material: 'Rose Pink & Sage Glass Beads',
    description:
      'Intricately woven collar of miniature dusty-rose crystal blossoms nestled among olive-green glass leaves.',
    inStock: true,
    tags: ['necklace', 'pink', 'floral', 'olive', 'beaded']
  },
  {
    id: 'kf-necklace-tangelo-daisy',
    title: 'Tangelo Daisy & Ivory Pearl Necklace',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 12,
    image: '/images/products/necklace-tangelo-daisy.jpg',
    galleryImages: [
      '/images/products/necklace-tangelo-daisy.jpg',
      '/images/products/earrings-apricot-pearl.jpg'
    ],
    badge: 'Sunlit Edit',
    material: 'Tangerine Seed Beads & Freshwater-Style Pearls',
    description:
      'Cheerful hand-strung daisy clusters in warm tangerine glass alternating with lustrous oval pearls.',
    inStock: true,
    tags: ['necklace', 'daisy', 'orange', 'pearl', 'summer']
  },
  {
    id: 'kf-earrings-apricot-pearl',
    title: 'Apricot Blossom & Pearl Hoop Drops',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7,
    image: '/images/products/earrings-apricot-pearl.jpg',
    galleryImages: [
      '/images/products/earrings-apricot-pearl.jpg',
      '/images/products/necklace-tangelo-daisy.jpg'
    ],
    badge: 'Dainty Pair',
    material: 'Amber Seed Bead Florals, Pearls & Gold Huggies',
    description:
      'Petite gold huggie hoops accented with woven tangerine bead blossoms and luminous dangling pearls.',
    inStock: true,
    tags: ['earrings', 'pearl', 'apricot', 'orange', 'hoops']
  },
  {
    id: 'kf-necklace-orchid-heart',
    title: 'Orchid Crystal & Pearl Heart Set',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 15,
    image: '/images/products/necklace-orchid-heart-set.jpg',
    galleryImages: ['/images/products/necklace-orchid-heart-set.jpg'],
    badge: 'Limited Run',
    material: 'Faceted Orchid Pink Glass Hearts & Faux Pearls',
    description:
      'Romantic silver-toned pearl chain adorned with vibrant orchid-pink faceted crystal heart motifs and matching drop earrings.',
    inStock: true,
    tags: ['necklace', 'earrings', 'pink', 'orchid', 'heart', 'set']
  },
  {
    id: 'kf-earrings-smoky-square',
    title: 'Smoky Amethyst Woven Lattice Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7.5,
    image: '/images/products/earrings-smoky-square.jpg',
    galleryImages: ['/images/products/earrings-smoky-square.jpg'],
    badge: 'Geometric',
    material: 'Smoky Plum Faceted Crystals & Silver Earwires',
    description:
      'Architectural square lattice earrings hand-stitched from deep smoky-plum faceted beads that shimmer under indoor or evening light.',
    inStock: true,
    tags: ['earrings', 'purple', 'amethyst', 'square', 'lattice']
  },
  {
    id: 'kf-earrings-crimson-zigzag',
    title: 'Crimson Dewdrop Cascading Threaders',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7.5,
    image: '/images/products/earrings-crimson-zigzag.jpg',
    galleryImages: ['/images/products/earrings-crimson-zigzag.jpg'],
    badge: 'Minimalist',
    material: 'Crimson Glass Rondelles & Fine Gold Wire',
    description:
      'Sculptural zig-zag ear silhouettes dotted with vivid ruby glass beads along featherlight non-tarnish gold-toned stems.',
    inStock: true,
    tags: ['earrings', 'red', 'crimson', 'minimal', 'gold']
  },
  {
    id: 'kf-earrings-violet-drop',
    title: 'Violet Lattice & Crystal Teardrop Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 8,
    image: '/images/products/earrings-violet-drop.jpg',
    galleryImages: ['/images/products/earrings-violet-drop.jpg'],
    badge: 'Handcrafted',
    material: 'Amethyst Seed Crystals & Lilac Teardrop Prisms',
    description:
      'Hand-beaded violet diamond clusters crowned with translucent lilac teardrop glass drops.',
    inStock: true,
    tags: ['earrings', 'violet', 'purple', 'teardrop', 'crystal']
  },
  {
    id: 'kf-earrings-lavender-wreath',
    title: 'Lavender Blossom Wreath Crystal Drops',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 8,
    image: '/images/products/earrings-lavender-wreath-1.jpg',
    galleryImages: [
      '/images/products/earrings-lavender-wreath-1.jpg',
      '/images/products/earrings-lavender-wreath-2.jpg'
    ],
    badge: 'Romantic',
    material: 'Soft Lavender Faceted Crystals & Silver Hooks',
    description:
      'Airy circular lavender crystal wreaths accented with dual shimmering beaded ribbon tails.',
    inStock: true,
    tags: ['earrings', 'lavender', 'wreath', 'pastel', 'crystal']
  },
  {
    id: 'kf-earrings-crimson-wreath',
    title: 'Crimson & Gold Beaded Halo Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7,
    image: '/images/products/earrings-crimson-wreath-1.jpg',
    galleryImages: [
      '/images/products/earrings-crimson-wreath-1.jpg',
      '/images/products/earrings-crimson-wreath-2.jpg'
    ],
    badge: 'Festive Edit',
    material: 'Ruby Glass Beads & Antique Gold Seed Stitch',
    description:
      'Delicate circular halo earrings woven with ruby-red glass pearls framed in fine gold seed bead stars.',
    inStock: true,
    tags: ['earrings', 'crimson', 'red', 'gold', 'halo']
  },
  {
    id: 'kf-bracelet-champagne-onyx',
    title: 'Champagne & Onyx Dual-Row Bracelet',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 10,
    image: '/images/products/bracelet-champagne-onyx-1.jpg',
    galleryImages: [
      '/images/products/bracelet-champagne-onyx-1.jpg',
      '/images/products/bracelet-champagne-onyx-2.jpg',
      '/images/products/bracelet-champagne-onyx-3.jpg'
    ],
    badge: 'Statement',
    material: 'Champagne Faceted Crystals & Matte Onyx Beads',
    description:
      'Broad, supple cuff-style bracelet hand-loomed with dual borders of deep black onyx framing warm champagne crystals.',
    inStock: true,
    tags: ['bracelet', 'champagne', 'onyx', 'black', 'gold']
  },
  {
    id: 'kf-bracelet-lilac-whisper',
    title: 'Lilac Whisper Woven Crystal Bracelet',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 8.5,
    image: '/images/products/bracelet-lilac-1.jpg',
    galleryImages: [
      '/images/products/bracelet-lilac-1.jpg',
      '/images/products/bracelet-lilac-2.jpg',
      '/images/products/bracelet-lilac-3.jpg'
    ],
    badge: 'Pastel Edit',
    material: 'Translucent Lilac Crystals & Silver Lobster Clasp',
    description:
      'Slender braided-cluster wrist piece combining lavender faceted crystals and satin pearl accents with adjustable chain.',
    inStock: true,
    tags: ['bracelet', 'lilac', 'lavender', 'pastel', 'silver']
  },
  {
    id: 'kf-bracelet-moonlight-noir',
    title: 'Moonlight Quartz & Onyx Floral Bracelet',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 9,
    image: '/images/products/bracelet-moonlight-noir.jpg',
    galleryImages: ['/images/products/bracelet-moonlight-noir.jpg'],
    badge: 'One-of-a-Kind',
    material: 'Clear Faceted Quartz & Obsidian Cluster Beads',
    description:
      'Contrasting hand-woven bracelet alternating ice-clear crystal florets with midnight-black faceted glass bands.',
    inStock: true,
    tags: ['bracelet', 'clear', 'black', 'monochrome', 'crystal']
  },
  {
    id: 'kf-earrings-cloud-pearl',
    title: 'Frosted Cloud Pearl Cluster Silver Hoops',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7.5,
    image: '/images/products/earrings-cloud-pearl-hoops.jpg',
    galleryImages: ['/images/products/earrings-cloud-pearl-hoops.jpg'],
    badge: 'Bridal Light',
    material: 'Clear Faceted Dewdrops, Pearls & Silver Hoops',
    description:
      'Lush clusters of icy-clear crystal prisms and satin white seed pearls woven along minimalist silver wire hoops.',
    inStock: true,
    tags: ['earrings', 'hoops', 'white', 'pearl', 'bridal']
  },
  {
    id: 'kf-earrings-rainbow-drops',
    title: 'Prism Rainbow Crystal Drop Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7.5,
    image: '/images/products/earrings-rainbow-drops.jpg',
    galleryImages: ['/images/products/earrings-rainbow-drops.jpg'],
    badge: 'Vibrant',
    material: 'Multi-Hue Faceted Bicone Crystals & Gold Wire',
    description:
      'Playful cluster drops arranged in a sunlit spectrum of ruby, amber, emerald, sapphire, and amethyst faceted crystals.',
    inStock: true,
    tags: ['earrings', 'rainbow', 'colorful', 'crystal', 'gold']
  },
  {
    id: 'kf-earrings-rainbow-hoops',
    title: 'Bohemian Rainbow Blossom Hoop Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 8,
    image: '/images/products/earrings-rainbow-hoops.jpg',
    galleryImages: ['/images/products/earrings-rainbow-hoops.jpg'],
    badge: 'Studio Favorite',
    material: 'Multicolor Glass Florals & Slim Silver Hoops',
    description:
      'Delicate silver hoops hand-wrapped along the lower curve with joyful multicolor crystal blossoms that catch sunlight.',
    inStock: true,
    tags: ['earrings', 'hoops', 'rainbow', 'boho', 'colorful']
  },
  {
    id: 'kf-earrings-hematite-star',
    title: 'Hematite Quatrefoil Silver Drop Earrings',
    category: 'jewellery',
    categoryLabel: 'Glass & Crystal Jewellery',
    priceUSD: 7.5,
    image: '/images/products/earrings-hematite-quatrefoil.jpg',
    galleryImages: ['/images/products/earrings-hematite-quatrefoil.jpg'],
    badge: 'Monochrome',
    material: 'Metallic Gunmetal Hematite & Rhodium Earwires',
    description:
      'Architectural four-point star earrings woven with mirror-finish charcoal hematite beads on sleek silver-toned huggies.',
    inStock: true,
    tags: ['earrings', 'hematite', 'silver', 'metallic', 'geometric']
  }
];

export const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: 'lb-1',
    title: 'Lavender & Cream Crochet Pearl Pouch',
    desc: 'Three-tier hand-crocheted drawstring pouch with luminous pearl strap on natural travertine.',
    image: '/images/products/crochet-lavender-pearl-pouch.jpg',
    mood: 'fibre',
    moodLabel: 'Fibre & Cotton'
  },
  {
    id: 'lb-2',
    title: 'Ivory Pearl & Amber Drop Suite',
    desc: 'Matched heirloom pearl collar, crystal teardrop bracelet, and delicate earrings.',
    image: '/images/products/suite-pearl-amber-trio.jpg',
    mood: 'gifting',
    moodLabel: 'Keepsake Unboxing'
  },
  {
    id: 'lb-3',
    title: 'Forest Emerald Knot & Teardrop Drops',
    desc: 'Deep emerald hand-woven beadwork finished with glossy crystal teardrops.',
    image: '/images/products/earrings-emerald-knot-1.jpg',
    mood: 'crystal',
    moodLabel: 'Prismatic Sunlight'
  },
  {
    id: 'lb-4',
    title: "The Maker's Workbench",
    desc: 'Spools of cotton thread, wood crochet hooks, crystal prisms, and design sketches.',
    image: '/images/atelier_studio.jpg',
    mood: 'atelier',
    moodLabel: 'Atelier & Craft'
  },
  {
    id: 'lb-5',
    title: 'Marigold Rose Bouquet Charm',
    desc: 'Miniature stitched bouquet of yellow roses wrapped in scalloped cream cotton.',
    image: '/images/products/crochet-rose-keychain-1.jpg',
    mood: 'fibre',
    moodLabel: 'Fibre & Cotton'
  },
  {
    id: 'lb-6',
    title: 'Peacock Iridescent Woven Bracelet',
    desc: 'Oil-slick metallic pearls hand-interlocked with delicate warm gold seed beads.',
    image: '/images/products/bracelet-peacock-1.jpg',
    mood: 'crystal',
    moodLabel: 'Prismatic Sunlight'
  },
  {
    id: 'lb-7',
    title: 'Obsidian Midnight 3-Piece Suite',
    desc: 'Sculptural jet-black faceted crystals styled for evening gifting.',
    image: '/images/products/suite-obsidian-trio.jpg',
    mood: 'gifting',
    moodLabel: 'Keepsake Unboxing'
  },
  {
    id: 'lb-8',
    title: 'Rosy Blossom & Olive Vine Necklace',
    desc: 'Soft pink woven blossoms interspersed with sage and olive glass foliage.',
    image: '/images/products/necklace-rosy-vine-1.jpg',
    mood: 'crystal',
    moodLabel: 'Prismatic Sunlight'
  },
  {
    id: 'lb-9',
    title: 'Ruby Cherry Pair Crochet Charm',
    desc: 'Plump ruby-red stitched cherries suspended from crisp botanical green leaves.',
    image: '/images/products/crochet-cherry-charm-1.jpg',
    mood: 'fibre',
    moodLabel: 'Fibre & Cotton'
  },
  {
    id: 'lb-10',
    title: 'Bohemian Rainbow Blossom Hoops',
    desc: 'Vibrant sunlit prism crystals woven onto delicate silver hoops.',
    image: '/images/products/earrings-rainbow-hoops.jpg',
    mood: 'crystal',
    moodLabel: 'Prismatic Sunlight'
  }
];
