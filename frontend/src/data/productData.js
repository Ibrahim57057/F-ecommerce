
/**
 * Product catalog.
 * `images[0]` is the primary shot; the rest are hover/gallery alternates.
 * Prices are plain numbers (IDR) — see utils/format.js for display.
 */
const products = [
  {
    id: 'syltherine',
    name: 'Syltherine',
    category: 'Chairs',
    desc: 'Stylish cafe chair',
    price: 2500000,
    oldPrice: 3500000,
    badge: 'discount',
    rating: 4.5,
    reviews: 5,
    sku: 'CH001',
    tags: 'Chair, Home, Shop',
    sizes: ['XS', 'L', 'XL'],
    colors: ['#816dfa', '#000000', '#b88e2f'],
    images: ['image1', 'image8', 'image7'],


  },
  {
    id: 'leviosa',
    name: 'Leviosa',
    category: 'Chairs',
    desc: 'Stylish lounge chair',
    price: 2500000,
    badge: null,
    rating: 4,
    reviews: 12,
    sku: 'CH002',
    tags: 'Chair, Living, Shop',
    sizes: ['S', 'M', 'L'],
    colors: ['#b88e2f', '#3a3a3a', '#e97171'],
    images: ['image3', 'image6', 'image4'],


  },
  {
    id: 'lolito',
    name: 'Lolito',
    category: 'Sofas',
    desc: 'Luxury big sofa',
    price: 7000000,
    oldPrice: 14000000,
    badge: 'discount',
    rating: 5,
    reviews: 8,
    sku: 'SF001',
    tags: 'Sofa, Living, Shop',
    sizes: ['L', 'XL'],
    colors: ['#816dfa', '#000000', '#b88e2f'],
    images: ['image4', 'image6', 'image10'],


  },
  {
    id: 'respira',
    name: 'Respira',
    category: 'Tables',
    desc: 'Outdoor bar table and stool',
    price: 500000,
    badge: 'new',
    rating: 4.5,
    reviews: 3,
    sku: 'TB001',
    tags: 'Table, Outdoor, Shop',
    sizes: ['S', 'M'],
    colors: ['#b88e2f', '#3a3a3a'],
    images: ['image5', 'image2', 'image13'],


  },
  {
    id: 'grifo',
    name: 'Grifo',
    category: 'Lighting',
    desc: 'Night lamp',
    price: 1500000,
    badge: null,
    rating: 4,
    reviews: 21,
    sku: 'LT001',
    tags: 'Lamp, Bedroom, Shop',
    sizes: ['S', 'M', 'L'],
    colors: ['#e97171', '#b88e2f', '#000000'],
    images: ['image10', 'image11', 'image8'],


  },
  {
    id: 'muggo',
    name: 'Muggo',
    category: 'Decor',
    desc: 'Small mug',
    price: 150000,
    badge: 'new',
    rating: 4.5,
    reviews: 17,
    sku: 'DC001',
    tags: 'Mug, Kitchen, Shop',
    sizes: ['S'],
    colors: ['#e97171', '#b88e2f', '#000000'],
    images: ['image11', 'image12', 'image2'],


  },
  {
    id: 'pingky',
    name: 'Pingky',
    category: 'Bedroom',
    desc: 'Cute bed set',
    price: 7000000,
    oldPrice: 14000000,
    badge: 'discount',
    rating: 5,
    reviews: 9,
    sku: 'BD001',
    tags: 'Bed, Bedroom, Shop',
    sizes: ['S', 'M', 'L'],
    colors: ['#816dfa', '#000000', '#b88e2f'],
    images: ['image12', 'image3', 'image7'],


  },
  {
    id: 'potty',
    name: 'Potty',
    category: 'Decor',
    desc: 'Minimalist flower pot',
    price: 500000,
    badge: 'new',
    rating: 4,
    reviews: 6,
    sku: 'DC002',
    tags: 'Pot, Decor, Shop',
    sizes: ['S', 'M'],
    colors: ['#2ec1ac', '#b88e2f', '#3a3a3a'],
    images: ['image13', 'image5', 'image1'],


  },
  {
    id: 'asgaard-sofa',
    name: 'Asgaard sofa',
    category: 'Sofas',
    desc: 'Sofas',
    price: 250000,
    badge: null,
    rating: 4.7,
    reviews: 204,
    sku: 'SS001',
    tags: 'Sofa, Chair, Home, Shop',
    sizes: ['L', 'XL', 'XS'],
    colors: ['#816dfa', '#000000', '#b88e2f'],
    images: ['asgaard-sofa3', 'outdoor-sofa-set3', 'outdoor-sofa-set21', 'stuart-sofa1'],


    specs: {
      general: {
        'Sales Package': '1 sectional sofa',
        'Model Number': 'TFCBLIGRBL6SRHS',
        'Secondary Material': 'Solid Wood',
        Configuration: 'L-shaped',
        'Upholstery Material': 'Fabric + Cotton',
        'Upholstery Color': 'Bright Grey & Lion',
        'Maximum Load Capacity': '280 KG',
        'Origin of Manufacture': 'India',
      },
      product: {
        'Filling Material': 'Foam',
        'Finish Type': 'Bright Grey & Lion',
        'Adjustable Headrest': 'No',
        Width: '265.32 cm',
        Height: '76 cm',
        Depth: '167.76 cm',
        Weight: '45 KG',
        'Seat Height': '41.52 cm',
        'Leg Height': '5.46 cm',
      },
      dimensions: {},
      warranty: {
        'Warranty Summary': '1 Year Manufacturing Warranty',
        'Warranty Service Type': 'For Warranty Claims or Any Product Related Issues Please Email at operations@trevifurniture.com',
        'Not Covered in Warranty': 'The Warranty Does Not Cover Damages Due To Usage Of The Product Beyond Its Intended Use And Wear & Tear In The Natural Course Of Product Usage.',
        'Domestic Warranty': '1 Year',
        'Warranty Against Manufacturing Defect': 'Warranty of the product is limited to manufacturing defects only.',
        'Covered in Warranty': 'For Warranty Claims or Any Product Related Issues Please Email at operations@trevifurniture.com',
      },
    },
  },
  {
    id: 'outdoor-sofa-set',
    name: 'Outdoor Sofa Set',
    category: 'Sofas',
    desc: 'Outdoor seating',
    price: 224000,
    badge: null,
    rating: 4.2,
    reviews: 145,
    sku: 'SS002',
    tags: 'Sofa, Outdoor, Shop',
    sizes: ['L', 'XL'],
    colors: ['#b88e2f', '#000000'],
    images: ['outdoor-sofa-set3', 'outdoor-sofa-set21', 'outdoor-sofa-set3', 'maya-sofa-three-seater11'],


    specs: {
      general: {
        'Sales Package': '1 Three Seater, 2 Single Seater',
        'Model Number': 'DTUBLIGRBL568',
        'Secondary Material': 'Solid Wood',
        Configuration: 'L-shaped',
        'Upholstery Material': 'Fabric + Cotton',
        'Upholstery Color': 'Bright Grey & Lion',
        'Maximum Load Capacity': '300 KG',
        'Origin of Manufacture': 'India',
      },
      product: {
        'Filling Material': 'Matte',
        'Finish Type': 'Bright Grey & Lion',
        'Adjustable Headrest': 'yes',
        Width: '265.32 cm',
        Height: '76 cm',
        Depth: '167.76 cm',
        Weight: '65 KG',
        'Seat Height': '41.52 cm',
        'Leg Height': '5.46 cm',
      },
      dimensions: {},
      warranty: {
        'Warranty Summary': '1.2 Year Manufacturing Warranty',
        'Warranty Service Type': 'For Warranty Claims or Any Product Related Issues Please Email at support@xyz.com',
        'Not Covered in Warranty': 'The Warranty Does Not Cover Damages Due To Usage Of The Product Beyond Its Intended Use And Wear & Tear In The Natural Course Of Product Usage.',
        'Domestic Warranty': '3 Months',
        'Warranty Against Manufacturing Defect': 'Warranty of the product is limited to manufacturing defects only.',
        'Covered in Warranty': 'For Warranty Claims or Any Product Related Issues Please Email at support@xyz.com',
      },
    },
  },
  {
    id: 'stuart-sofa',
    name: 'Stuart sofa',
    category: 'Sofas',
    desc: 'Compact two seater',
    price: 320000,
    badge: null,
    rating: 4.3,
    reviews: 38,
    sku: 'SS003',
    tags: 'Sofa, Living, Shop',
    sizes: ['S', 'M', 'L'],
    colors: ['#3a3a3a', '#b88e2f'],
    images: ['stuart-sofa1', 'outdoor-sofa-set3', 'image6'],


  },
  {
    id: 'maya-sofa',
    name: 'Maya sofa',
    category: 'Sofas',
    desc: 'Three seater sofa',
    price: 410000,
    badge: null,
    rating: 4.6,
    reviews: 52,
    sku: 'SS004',
    tags: 'Sofa, Living, Shop',
    sizes: ['M', 'L', 'XL'],
    colors: ['#e97171', '#000000', '#b88e2f'],
    images: ['maya-sofa-three-seater11', 'image4', 'cloud-sofa-three-seater-ottoman22'],


  },
  {
    id: 'cloud-sofa',
    name: 'Cloud sofa',
    category: 'Sofas',
    desc: 'Sofa with ottoman',
    price: 560000,
    badge: 'new',
    rating: 4.8,
    reviews: 27,
    sku: 'SS005',
    tags: 'Sofa, Living, Shop',
    sizes: ['L', 'XL'],
    colors: ['#816dfa', '#b88e2f'],
    images: ['cloud-sofa-three-seater-ottoman11', 'cloud-sofa-three-seater-ottoman22', 'maya-sofa-three-seater11'],


  },
  {
    id: 'casaliving',
    name: 'Casaliving Wood',
    category: 'Tables',
    desc: 'Solid wood coffee table',
    price: 270000,
    badge: null,
    rating: 4.4,
    reviews: 19,
    sku: 'TB002',
    tags: 'Table, Wood, Shop',
    sizes: ['S', 'M'],
    colors: ['#b88e2f', '#3a3a3a'],
    images: ['asgaard-sofa7', 'image5', 'outdoor-sofa-set21'],


  },
  {
    id: 'nordic-chair',
    name: 'Nordic chair',
    category: 'Chairs',
    desc: 'Minimal wooden chair',
    price: 180000,
    badge: null,
    rating: 4.1,
    reviews: 11,
    sku: 'CH003',
    tags: 'Chair, Wood, Shop',
    sizes: ['S', 'M'],
    colors: ['#b88e2f', '#000000'],
    images: ['image2', 'image1', 'image3'],


  },
  {
    id: 'walnut-table',
    name: 'Walnut table',
    category: 'Tables',
    desc: 'Dining table',
    price: 340000,
    oldPrice: 420000,
    badge: 'discount',
    rating: 4.5,
    reviews: 23,
    sku: 'TB003',
    tags: 'Table, Dining, Shop',
    sizes: ['M', 'L'],
    colors: ['#3a3a3a', '#b88e2f'],
    images: ['image6', 'image4', 'image10'],


  },
];

/* Extra catalog entries so Shop can paginate like the design (32 items). */
const EXTRA = [
  ['oslo-lounge', 'Oslo lounge', 'Chairs', 'Compact lounge chair', 420000, null, 4.2, 14, ['image2', 'image8']],
  ['bergen-sofa', 'Bergen sofa', 'Sofas', 'Three seater sofa', 380000, 460000, 4.4, 31, ['image6', 'image4']],
  ['helsinki-table', 'Helsinki table', 'Tables', 'Oak dining table', 290000, null, 4.0, 9, ['image5', 'image10']],
  ['stockholm-lamp', 'Stockholm lamp', 'Lighting', 'Desk lamp', 95000, null, 4.6, 22, ['image11', 'image12']],
  ['aarhus-chair', 'Aarhus chair', 'Chairs', 'Accent chair', 210000, null, 4.1, 7, ['image3', 'image1']],
  ['bergen-side', 'Bergen side table', 'Tables', 'Round side table', 120000, 150000, 4.3, 18, ['image13', 'image6']],
  ['fjord-sofa', 'Fjord sofa', 'Sofas', 'Modular sofa', 540000, null, 4.7, 26, ['outdoor-sofa-set21', 'outdoor-sofa-set3']],
  ['oslo-dining', 'Oslo dining set', 'Tables', 'Dining table + chairs', 720000, 890000, 4.5, 12, ['image4', 'image7']],
  ['trondheim-bed', 'Trondheim bed', 'Bedroom', 'King size bed', 1500000, null, 4.8, 15, ['image12', 'image3']],
  ['bergen-shelf', 'Bergen shelf', 'Decor', 'Wall shelf unit', 260000, null, 4.0, 5, ['image8', 'image2']],
  ['haugesund-lamp', 'Haugesund lamp', 'Lighting', 'Floor lamp', 180000, 220000, 4.4, 19, ['image10', 'image13']],
  ['stavanger-chair', 'Stavanger chair', 'Chairs', 'Lounge chair', 330000, null, 4.6, 33, ['image1', 'image5']],
  ['bergen-rug', 'Bergen rug', 'Decor', 'Wool area rug', 140000, null, 4.2, 11, ['image7', 'image11']],
  ['oslo-ottoman', 'Oslo ottoman', 'Decor', 'Footstool', 90000, null, 4.1, 8, ['image6', 'image12']],
  ['trondheim-desk', 'Trondheim desk', 'Tables', 'Study desk', 310000, null, 4.3, 16, ['image4', 'image10']],
  ['brygge-sofa', 'Brygge sofa', 'Sofas', 'Compact sofa', 275000, 320000, 4.5, 21, ['outdoor-sofa-set3', 'asgaard-sofa3']],
].map(([id, name, category, desc, price, oldPrice, rating, reviews, images]) => ({
  id,
  name,
  category,
  desc,
  price,
  oldPrice,
  badge: oldPrice ? 'discount' : reviews % 3 === 0 ? 'new' : null,
  rating,
  reviews,
  sku: id.slice(0, 2).toUpperCase() + '00' + id.length,
  tags: `${category}, Shop`,
  sizes: ['S', 'M', 'L'],
  colors: ['#b88e2f', '#000000', '#816dfa'],
  images,


}));

products.push(...EXTRA);



export const formatPrice = (price) =>
  `Rp ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

/* ------------------------------------------------------------------ */
/*  Real product copy — generated per category so every product gets  */
/*  unique, human-sounding English description/details.               */
/* ------------------------------------------------------------------ */
const hash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
const pick = (arr, seed) => arr[hash(seed) % arr.length];
const art = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');
const niceDesc = (d) => {
  const l = d.toLowerCase();
  if (l === 'sofas') return 'sofa';
  if (l === 'outdoor seating') return 'outdoor sofa set';
  return l;
};

const COPY = {
  Chairs: {
    details: [
      (p) => `${art(p.desc)} ${p.desc.toLowerCase()} with a solid hardwood frame and contoured seat, finished in a warm matte tone that pairs well with both modern and rustic interiors.`,
      (p) => `${p.name} is built for everyday comfort — a reinforced seat base, smooth rounded edges, and a durable lacquer finish that shrugs off daily wear.`,
      (p) => `Crafted as ${art(p.desc)} ${p.desc.toLowerCase()}, this piece balances clean lines with practical ergonomics, making it equally suited to dining rooms, offices, and cozy reading corners.`,
    ],
    description: [
      (p) => `The ${p.name} brings quiet confidence to any room. Its considered proportions and warm finish make it easy to style, while the sturdy hardwood construction ensures it stays beautiful through years of everyday use. Assembly is quick, and the result feels far more expensive than the price suggests.`,
      (p) => `Designed for real life, the ${p.name} offers the kind of comfort you notice the moment you sit down. The frame is built from kiln-dried hardwood for long-term stability, and the seat is shaped to support long sitting sessions without sagging.`,
      (p) => `If you're furnishing a space that needs to work as hard as it looks, the ${p.name} is a smart choice. It blends into a wide range of decor styles, holds up to daily use, and arrives ready to assemble in minutes.`,
    ],
  },
  Sofas: {
    details: [
      (p) => `A generously proportioned ${p.desc.toLowerCase()} upholstered in soft-touch fabric over a kiln-dried hardwood frame, with deep seating and supportive back cushions.`,
      (p) => `${p.name} combines a sturdy hardwood skeleton with plush foam-and-fiber cushions, finished with welted seams and tapered legs for a refined silhouette.`,
      (p) => `This ${p.desc.toLowerCase()} is designed for lounging — wide seat cushions, a low profile, and durable upholstery that keeps its shape through daily family life.`,
    ],
    description: [
      (p) => `The ${p.name} is the kind of sofa that earns its place in the living room. Deep, comfortable seating is wrapped in durable upholstery, while the hardwood frame gives it a solidity you can feel the moment you sit. It suits everything from movie nights to formal entertaining.`,
      (p) => `Built to be lived on, the ${p.name} pairs a sturdy hardwood frame with cushions that keep their loft. The low, wide profile makes small rooms feel larger, and the neutral palette works with virtually any decor.`,
      (p) => `For families and frequent hosts, the ${p.name} offers the rare combination of looks-good-and-feels-great. Stain-resistant fabric, solid joinery, and easy-clean covers make it as practical as it is inviting.`,
    ],
  },
  Tables: {
    details: [
      (p) => `${art(p.desc)} ${p.desc.toLowerCase()} crafted from solid wood with a smooth, sealed surface that resists water rings, scratches, and everyday wear.`,
      (p) => `${p.name} features a stable hardwood base and a generously sized top, finished in a warm tone that highlights the natural grain.`,
      (p) => `This ${p.desc.toLowerCase()} balances clean Scandinavian lines with honest materials — solid wood legs, a level surface, and hardware that stays tight over time.`,
    ],
    description: [
      (p) => `The ${p.name} anchors any dining or living space with quiet confidence. Solid wood construction means it can handle daily meals, homework, and everything in between, while the simple silhouette keeps the focus on your space, not the furniture.`,
      (p) => `Made for daily use, the ${p.name} pairs a sturdy hardwood frame with a smooth, sealed tabletop. It assembles quickly, sits level on uneven floors, and develops a beautiful patina with age.`,
      (p) => `Whether it's hosting Sunday dinners or holding your morning coffee, the ${p.name} earns its keep. The warm wood finish flatters most interiors, and the proportions are sized to work in both compact apartments and larger homes.`,
    ],
  },
  Lighting: {
    details: [
      (p) => `${art(p.desc)} ${p.desc.toLowerCase()} with a soft, diffused glow and an adjustable arm, finished in matte black or warm brass to suit bedside and desk use.`,
      (p) => `${p.name} delivers warm, eye-friendly light through a fabric or opal shade, with a stable weighted base and smooth dimming-friendly output.`,
      (p) => `This ${p.desc.toLowerCase()} focuses light exactly where you need it — a flexible head, quiet stable base, and a finish that blends into modern and classic rooms alike.`,
    ],
    description: [
      (p) => `The ${p.name} proves that good lighting changes everything. Its warm, diffused glow flatters skin tones and wood surfaces, while the adjustable head lets you aim light exactly where it's needed — reading, working, or winding down.`,
      (p) => `Designed for the hours that matter most, the ${p.name} emits a soft warm light that won't strain your eyes late at night. The weighted base stays put, and the simple shade keeps the look timeless.`,
      (p) => `Small but mighty, the ${p.name} brings a warm pool of light to desks, bedsides, and shelves. It pairs a minimal silhouette with practical adjustability, making it one of the easiest upgrades in your home.`,
    ],
  },
  Decor: {
    details: [
      (p) => `${art(p.desc)} ${p.desc.toLowerCase()} with clean lines and a tactile finish, sized to layer into shelves, tabletops, and entryways without cluttering the eye.`,
      (p) => `${p.name} is a small piece with outsized style — hand-finished surfaces, thoughtful proportions, and a versatile look that works in any room.`,
      (p) => `This ${p.desc.toLowerCase()} brings warmth and texture to your space, with a neutral palette designed to complement — not compete with — your existing decor.`,
    ],
    description: [
      (p) => `The ${p.name} is the finishing touch your shelves have been waiting for. Its tactile surface and considered proportions make it equally at home on a coffee table, a bathroom shelf, or a mantel.`,
      (p) => `Small decor pieces do the heavy lifting of making a house feel like home, and the ${p.name} delivers. Durable materials, a timeless shape, and a finish that photographs beautifully — it's the kind of piece guests always ask about.`,
      (p) => `The ${p.name} layers texture and warmth into any room. It's sized to work in groups or solo, built to last, and styled to blend with the calm, natural palette that defines modern interiors.`,
    ],
  },
  Bedroom: {
    details: [
      (p) => `${art(p.desc)} ${p.desc.toLowerCase()} with a solid slatted base, upholstered headboard, and low-profile frame designed for restful sleep and easy styling.`,
      (p) => `${p.name} combines a sturdy hardwood frame with soft textiles — designed for comfort from day one, with a look that stays fresh for years.`,
      (p) => `This ${p.desc.toLowerCase()} prioritizes rest: a supportive slatted base, clean-lined headboard, and a footprint that fits most bedrooms without overwhelming them.`,
    ],
    description: [
      (p) => `The ${p.name} turns your bedroom into a retreat. A supportive slatted base keeps your mattress performing at its best, while the clean-lined design and neutral upholstery keep the room feeling calm and uncluttered.`,
      (p) => `Sleep is the whole point, and the ${p.name} is built around it. The solid hardwood frame eliminates squeaks, the slatted base promotes airflow, and the low profile makes the room feel larger than it is.`,
      (p) => `The ${p.name} pairs honest materials with a restful silhouette. It's the centerpiece your bedroom deserves — sturdy enough for decades of use, beautiful enough to be the first thing you see in the morning.`,
    ],
  },
};

const FALLBACK = {
  details: (p) => `${p.name} — a thoughtfully crafted ${p.desc.toLowerCase()} built from quality materials and finished to a high standard.`,
  description: (p) => `The ${p.name} brings considered design and honest construction to your home. ${p.desc}, finished in a versatile palette that suits a wide range of interiors.`,
};

products.forEach((p) => {
  const cat = COPY[p.category] ?? FALLBACK;
  p.details = pick(cat.details, p.id + ':d')({ ...p, desc: niceDesc(p.desc) });
  p.description = pick(cat.description, p.id + ':p')({ ...p, desc: niceDesc(p.desc) });
});

export { products };
