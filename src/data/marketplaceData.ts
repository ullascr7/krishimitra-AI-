import type { Language } from '../types/agri';

export const MARKETPLACE_CARD_IMAGES = {
  rent: '/src/assets/images/card_rent_tractor_1798003454650.jpg',
  buySell: '/src/assets/images/card_buy_sell_1798003454746.jpg',
  labour: '/src/assets/images/card_labour_workers_1798003455611.jpg',
  community: '/src/assets/images/card_community_farmers_1798003455126.jpg',
  market: '/src/assets/images/card_market_rates_1798003457230.jpg',
} as const;

export type RentCategory = 'All' | 'Tractor' | 'Harvester' | 'Sprayer' | 'Borewell' | 'Tiller';

export interface RentalListing {
  id: string;
  title: string;
  category: Exclude<RentCategory, 'All'>;
  price: number;
  unit: 'hour' | 'day' | 'acre';
  location: string;
  ownerName: string;
  phone: string;
  rating: number;
  available: boolean;
  description: string;
  image: string;
  isUserOwned?: boolean;
  status?: 'active' | 'paused';
}

export type BuySellCategory = 'All' | 'Seeds' | 'Produce' | 'Fertilizer' | 'Livestock' | 'Tools';

export interface MarketListing {
  id: string;
  title: string;
  category: Exclude<BuySellCategory, 'All'>;
  price: number;
  unit: string;
  quantity: string;
  location: string;
  sellerName: string;
  phone: string;
  description: string;
  image: string;
  isUserOwned?: boolean;
  status?: 'active' | 'sold';
}

export type LabourCategory = 'All' | 'Harvesting' | 'Operator' | 'Spraying' | 'Weeding' | 'Irrigation';

export interface LabourListing {
  id: string;
  name: string;
  role: string;
  category: Exclude<LabourCategory, 'All'>;
  ratePerDay: number;
  teamSize: number;
  experienceYears: number;
  location: string;
  phone: string;
  languages: string[];
  available: boolean;
  description: string;
  isUserOwned?: boolean;
  status?: 'active' | 'paused';
}

export interface AgriExpertProfile {
  id: string;
  name: string;
  role: string;
  specialty: string;
  crops: string[];
  languages: Language[];
  experienceYears: number;
  location: string;
  feeLabel: string;
  rating: number;
  nextSlot: string;
  phone: string;
  availability: 'Available Today' | 'Next Slot Tomorrow';
}

export type CommunityTopic = 'All' | 'Pest Help' | 'Watering' | 'Market Price' | 'Seeds' | 'Success Story';

export interface CommunityReply {
  id: string;
  author: string;
  location: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  location: string;
  topic: Exclude<CommunityTopic, 'All'>;
  crop: string;
  title: string;
  body: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: string;
  replies: CommunityReply[];
  isUserOwned?: boolean;
}

export interface MandiRate {
  id: string;
  commodity: string;
  variety: string;
  market: string;
  state: string;
  minPrice: number;
  modalPrice: number;
  maxPrice: number;
  change: number; // ₹ delta vs yesterday
  arrivalsTonnes: number;
  updatedLabel: string;
}

export interface UserBooking {
  id: string;
  kind: 'rent' | 'buy' | 'labour' | 'expert';
  itemId: string;
  title: string;
  providerName: string;
  date: string;
  notes: string;
  priceSummary: string;
  status: 'Requested' | 'Confirmed' | 'Cancelled';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetTab?: string;
}

export const INITIAL_RENTALS: RentalListing[] = [
  {
    id: 'rent-1',
    title: 'John Deere 5050D Tractor (50 HP) + Cultivator',
    category: 'Tractor',
    price: 750,
    unit: 'hour',
    location: 'Mandya, Karnataka',
    ownerName: 'Mahesh Gowda',
    phone: '+91 98450 22148',
    rating: 4.8,
    available: true,
    description: 'Clean 50 HP tractor with 9-tyne cultivator and rotavator attachment. Experienced driver included.',
    image: MARKETPLACE_CARD_IMAGES.rent,
    status: 'active',
  },
  {
    id: 'rent-2',
    title: 'Kubota Paddy Combine Harvester',
    category: 'Harvester',
    price: 2200,
    unit: 'acre',
    location: 'Thanjavur, Tamil Nadu',
    ownerName: 'Senthil Kumar',
    phone: '+91 94431 78012',
    rating: 4.9,
    available: true,
    description: 'Low grain-loss rubber track harvester ideal for wet and dry paddy fields.',
    image: '/src/assets/images/card_farm_check_1798002979470.jpg',
    status: 'active',
  },
  {
    id: 'rent-3',
    title: 'Agri Spraying Drone (10L Tank)',
    category: 'Sprayer',
    price: 450,
    unit: 'acre',
    location: 'Kolar, Karnataka',
    ownerName: 'Ramesh Reddy',
    phone: '+91 99002 61345',
    rating: 4.7,
    available: true,
    description: 'Fast uniform spraying for tomato, paddy, and cotton. Completes 1 acre in 12 minutes.',
    image: '/src/assets/images/card_leaf_doctor_1798002978701.jpg',
    status: 'active',
  },
  {
    id: 'rent-4',
    title: 'Borewell Drilling & Motor Repair Rig',
    category: 'Borewell',
    price: 12000,
    unit: 'day',
    location: 'Raichur, Karnataka',
    ownerName: 'Basavaraj Patil',
    phone: '+91 94480 55421',
    rating: 4.6,
    available: true,
    description: 'Full truck-mounted borewell compressor rig plus submersible pump fitting service.',
    image: '/src/assets/images/card_farm_type_1798002978878.jpg',
    status: 'active',
  },
  {
    id: 'rent-5',
    title: 'Honda Power Tiller & Ridge Maker',
    category: 'Tiller',
    price: 1100,
    unit: 'day',
    location: 'Vidarbha, Maharashtra',
    ownerName: 'Suresh Deshmukh',
    phone: '+91 98223 19044',
    rating: 4.5,
    available: true,
    description: 'Fuel-efficient inter-row weeding tiller for cotton, sugarcane, and vegetable plots.',
    image: MARKETPLACE_CARD_IMAGES.rent,
    status: 'active',
  },
  {
    id: 'rent-6',
    title: 'Mahindra Arjun 555 + Laser Land Leveler',
    category: 'Tractor',
    price: 950,
    unit: 'hour',
    location: 'Ludhiana, Punjab',
    ownerName: 'Harpreet Singh',
    phone: '+91 98140 88210',
    rating: 4.9,
    available: true,
    description: 'Laser-guided precision leveling saves up to 25% irrigation water in wheat and paddy.',
    image: MARKETPLACE_CARD_IMAGES.rent,
    status: 'active',
  },
];

export const INITIAL_MARKET_LISTINGS: MarketListing[] = [
  {
    id: 'buy-1',
    title: 'Certified Sona Masoori Paddy Seeds (25 kg)',
    category: 'Seeds',
    price: 1250,
    unit: 'bag',
    quantity: '40 bags ready',
    location: 'Mandya, Karnataka',
    sellerName: 'Kaveri Seed Co-op',
    phone: '+91 98441 33490',
    description: 'High-germination (92%) disease-tolerant paddy seed packs direct from FPO store.',
    image: MARKETPLACE_CARD_IMAGES.buySell,
    status: 'active',
  },
  {
    id: 'buy-2',
    title: 'Fresh Farm Tomatoes — Grade A Crates',
    category: 'Produce',
    price: 520,
    unit: 'crate (25 kg)',
    quantity: '65 crates',
    location: 'Kolar, Karnataka',
    sellerName: 'Venkatesh Murthy',
    phone: '+91 97400 11284',
    description: 'Firm, freshly harvested hybrid tomatoes ready for direct mandi or wholesale pickup.',
    image: MARKETPLACE_CARD_IMAGES.buySell,
    status: 'active',
  },
  {
    id: 'buy-3',
    title: 'Enriched Vermicompost Organic Manure',
    category: 'Fertilizer',
    price: 380,
    unit: '50 kg bag',
    quantity: '120 bags',
    location: 'Thanjavur, Tamil Nadu',
    sellerName: 'GreenEarth BioFarms',
    phone: '+91 94432 88910',
    description: 'Well-sieved cow dung vermicompost rich in microbes, boosts soil water retention.',
    image: '/src/assets/images/card_soil_tips_1798002979712.jpg',
    status: 'active',
  },
  {
    id: 'buy-4',
    title: 'Healthy Gir Dairy Cow (2nd Lactation)',
    category: 'Livestock',
    price: 68000,
    unit: 'cow',
    quantity: '1 available',
    location: 'Anand, Gujarat',
    sellerName: 'Patel Dairy Farm',
    phone: '+91 98250 44123',
    description: 'Vaccinated, calm temperament, currently giving 14 litres pure A2 milk daily.',
    image: '/src/assets/images/card_farm_type_1798002978878.jpg',
    status: 'active',
  },
  {
    id: 'buy-5',
    title: '16L Battery Knapsack Sprayer (Dual Motor)',
    category: 'Tools',
    price: 2650,
    unit: 'piece',
    quantity: '12 in stock',
    location: 'Indore, Madhya Pradesh',
    sellerName: 'Kisan Agro Hardware',
    phone: '+91 98260 77812',
    description: 'Heavy-duty rechargeable sprayer with brass nozzles and 12V lithium battery.',
    image: '/src/assets/images/card_leaf_doctor_1798002978701.jpg',
    status: 'active',
  },
  {
    id: 'buy-6',
    title: 'Golden Lokwan Wheat — Clean Grain Sacks',
    category: 'Produce',
    price: 2580,
    unit: 'quintal',
    quantity: '30 quintals',
    location: 'Ludhiana, Punjab',
    sellerName: 'Gurpreet Sandhu',
    phone: '+91 98155 66702',
    description: 'Sun-dried, moisture below 12%, uniform bold grain ideal for flour mills or retail.',
    image: MARKETPLACE_CARD_IMAGES.market,
    status: 'active',
  },
];

export const INITIAL_LABOUR_LISTINGS: LabourListing[] = [
  {
    id: 'lab-1',
    name: 'Shankar & Paddy Harvest Crew',
    role: 'Transplanting & Harvesting Team',
    category: 'Harvesting',
    ratePerDay: 520,
    teamSize: 8,
    experienceYears: 9,
    location: 'Mandya, Karnataka',
    phone: '+91 98456 71022',
    languages: ['Kannada', 'Hindi'],
    available: true,
    description: 'Experienced 8-member crew for rice transplanting, manual harvesting, and bundling.',
    status: 'active',
  },
  {
    id: 'lab-2',
    name: 'Prakash Nair',
    role: 'Licensed Tractor & Harvester Operator',
    category: 'Operator',
    ratePerDay: 750,
    teamSize: 1,
    experienceYears: 12,
    location: 'Thanjavur, Tamil Nadu',
    phone: '+91 94435 12980',
    languages: ['Tamil', 'English', 'Kannada'],
    available: true,
    description: 'Skilled with John Deere, Kubota harvesters, laser levelers, and seed drills.',
    status: 'active',
  },
  {
    id: 'lab-3',
    name: 'Kavitha Women Self-Help Group',
    role: 'Weeding & Vegetable Picking Crew',
    category: 'Weeding',
    ratePerDay: 420,
    teamSize: 10,
    experienceYears: 6,
    location: 'Kolar, Karnataka',
    phone: '+91 99801 44519',
    languages: ['Kannada', 'Telugu'],
    available: true,
    description: 'Fast and careful hand-weeding, staking, and tomato/chilli picking team.',
    status: 'active',
  },
  {
    id: 'lab-4',
    name: 'Rajendra Spraying Services',
    role: 'Safe Crop Spraying Crew',
    category: 'Spraying',
    ratePerDay: 600,
    teamSize: 2,
    experienceYears: 7,
    location: 'Vidarbha, Maharashtra',
    phone: '+91 98234 90811',
    languages: ['Marathi', 'Hindi'],
    available: true,
    description: 'Equipped with safety masks, power sprayers, and accurate per-acre dosage measuring.',
    status: 'active',
  },
  {
    id: 'lab-5',
    name: 'Naveen Drip Irrigation Tech',
    role: 'Drip Line Setup & Repair',
    category: 'Irrigation',
    ratePerDay: 800,
    teamSize: 2,
    experienceYears: 8,
    location: 'Raichur, Karnataka',
    phone: '+91 94491 20334',
    languages: ['Kannada', 'Hindi', 'English'],
    available: true,
    description: 'New drip lateral installation, venturi fertilizer injectors, and valve leak fixes.',
    status: 'active',
  },
  {
    id: 'lab-6',
    name: 'Devendra Singh Team',
    role: 'Wheat & Cotton Picking Crew',
    category: 'Harvesting',
    ratePerDay: 480,
    teamSize: 6,
    experienceYears: 11,
    location: 'Indore, Madhya Pradesh',
    phone: '+91 98270 55412',
    languages: ['Hindi'],
    available: true,
    description: 'Reliable seasonal crew available on short notice for picking, loading, and weighing.',
    status: 'active',
  },
];

export const AGRI_EXPERTS: AgriExpertProfile[] = [
  {
    id: 'exp-1',
    name: 'Dr. Raghavendra Rao',
    role: 'Senior Agronomist (KVK)',
    specialty: 'Rice, Maize & Soil Health',
    crops: ['Rice', 'Maize', 'Sugarcane'],
    languages: ['en', 'kn'],
    experienceYears: 16,
    location: 'Mandya, Karnataka',
    feeLabel: 'Free First Call',
    rating: 4.9,
    nextSlot: 'Today, 4:30 PM',
    phone: '1800-180-1551',
    availability: 'Available Today',
  },
  {
    id: 'exp-2',
    name: 'Dr. Meena Deshpande',
    role: 'Plant Disease Specialist',
    specialty: 'Tomato Blight & Organic Control',
    crops: ['Tomato', 'Cotton', 'Groundnut'],
    languages: ['en', 'hi', 'kn'],
    experienceYears: 12,
    location: 'Kolar, Karnataka',
    feeLabel: '₹150 / 20 min',
    rating: 4.8,
    nextSlot: 'Today, 6:00 PM',
    phone: '+91 80 2341 5520',
    availability: 'Available Today',
  },
  {
    id: 'exp-3',
    name: 'Prof. Sukhwinder Gill',
    role: 'Wheat & Water Management Advisor',
    specialty: 'Drip Irrigation & Fertilizer Timing',
    crops: ['Wheat', 'Rice', 'Cotton'],
    languages: ['en', 'hi'],
    experienceYears: 19,
    location: 'Ludhiana, Punjab',
    feeLabel: '₹200 / 20 min',
    rating: 4.9,
    nextSlot: 'Tomorrow, 10:00 AM',
    phone: '+91 161 240 1960',
    availability: 'Next Slot Tomorrow',
  },
  {
    id: 'exp-4',
    name: 'S. Aravind Kumar',
    role: 'Organic Farming Mentor',
    specialty: 'Jeevamrut, Compost & Pest Traps',
    crops: ['Rice', 'Tomato', 'Groundnut', 'Sugarcane'],
    languages: ['en', 'kn', 'hi'],
    experienceYears: 10,
    location: 'Thanjavur, Tamil Nadu',
    feeLabel: 'Free First Call',
    rating: 4.7,
    nextSlot: 'Today, 5:15 PM',
    phone: '+91 94430 44120',
    availability: 'Available Today',
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author: 'Manjunath K.',
    location: 'Mandya, Karnataka',
    topic: 'Pest Help',
    crop: 'Tomato',
    title: 'Small brown rings on lower tomato leaves after yesterday’s rain',
    body: 'I saw yellow edges around brown spots on 4 plants. Should I pluck those leaves first before spraying Neem oil?',
    likes: 18,
    likedByMe: false,
    createdAt: '2 hrs ago',
    replies: [
      {
        id: 'rep-1',
        author: 'Anitha R.',
        location: 'Kolar',
        text: 'Yes brother, pluck and remove the bottom spotted leaves far from the plot, then spray 5ml/L Neem oil in the evening.',
        createdAt: '1 hr ago',
      },
      {
        id: 'rep-2',
        author: 'Ramesh S.',
        location: 'Mysuru',
        text: 'Also avoid watering on top of the leaves—drip near roots stopped it from spreading in my field.',
        createdAt: '40 mins ago',
      },
    ],
  },
  {
    id: 'post-2',
    author: 'Harbhajan Singh',
    location: 'Ludhiana, Punjab',
    topic: 'Success Story',
    crop: 'Wheat',
    title: 'Saved 3 bags of urea using split doses & soil check!',
    body: 'Last season I put all urea at once and leaves turned soft. Splitting into 2 smaller doses gave stronger stalks and saved ₹900 per acre.',
    likes: 34,
    likedByMe: false,
    createdAt: '5 hrs ago',
    replies: [
      {
        id: 'rep-3',
        author: 'Vikram P.',
        location: 'Indore',
        text: 'Great tip! Adding compost during first ploughing also helped my wheat hold water longer.',
        createdAt: '3 hrs ago',
      },
    ],
  },
  {
    id: 'post-3',
    author: 'Selvam V.',
    location: 'Thanjavur, Tamil Nadu',
    topic: 'Market Price',
    crop: 'Rice',
    title: 'Paddy prices rising slightly at local mandi this week',
    body: 'Sona Masoori fetched ₹2,420 per quintal today in our yard with moisture under 14%. Good time to dry properly before weighing.',
    likes: 22,
    likedByMe: false,
    createdAt: 'Yesterday',
    replies: [],
  },
  {
    id: 'post-4',
    author: 'Deepak Joshi',
    location: 'Vidarbha, Maharashtra',
    topic: 'Watering',
    crop: 'Cotton',
    title: 'Dry straw mulching kept soil cool during 37°C heat',
    body: 'Sharing what worked for us: covering between rows with dry stalks reduced evaporation and saved two full watering cycles.',
    likes: 27,
    likedByMe: false,
    createdAt: '2 days ago',
    replies: [
      {
        id: 'rep-4',
        author: 'Prabhakar G.',
        location: 'Raichur',
        text: 'Trying this on my groundnut rows tomorrow morning. Evening watering + mulch works wonders!',
        createdAt: '1 day ago',
      },
    ],
  },
];

export const MANDI_RATES: MandiRate[] = [
  { id: 'mr-1', commodity: 'Rice', variety: 'Sona Masoori (Paddy)', market: 'Mandya APMC', state: 'Karnataka', minPrice: 2280, modalPrice: 2420, maxPrice: 2560, change: 65, arrivalsTonnes: 410, updatedLabel: 'Today' },
  { id: 'mr-2', commodity: 'Ragi', variety: 'GPU-28 Finger Millet', market: 'Mysuru APMC', state: 'Karnataka', minPrice: 3650, modalPrice: 3920, maxPrice: 4180, change: 90, arrivalsTonnes: 185, updatedLabel: 'Today' },
  { id: 'mr-3', commodity: 'Coconut', variety: 'Dry Copra / Mature', market: 'Tiptur APMC', state: 'Karnataka', minPrice: 10200, modalPrice: 11100, maxPrice: 11900, change: 220, arrivalsTonnes: 160, updatedLabel: 'Today' },
  { id: 'mr-4', commodity: 'Maize', variety: 'Yellow Hybrid (Corn)', market: 'Indore Krishi Mandi', state: 'Madhya Pradesh', minPrice: 2040, modalPrice: 2210, maxPrice: 2340, change: 55, arrivalsTonnes: 290, updatedLabel: 'Today' },
  { id: 'mr-5', commodity: 'Wheat', variety: 'HD-3086 Sharbati', market: 'Ludhiana Grain Mkt', state: 'Punjab', minPrice: 2390, modalPrice: 2540, maxPrice: 2680, change: 30, arrivalsTonnes: 640, updatedLabel: 'Today' },
  { id: 'mr-6', commodity: 'Jowar', variety: 'Maldandi Sorghum', market: 'Raichur APMC', state: 'Karnataka', minPrice: 3050, modalPrice: 3320, maxPrice: 3580, change: 45, arrivalsTonnes: 120, updatedLabel: 'Today' },
  { id: 'mr-7', commodity: 'Bajra', variety: 'Pearl Millet Hybrid', market: 'Anand APMC', state: 'Gujarat', minPrice: 2320, modalPrice: 2510, maxPrice: 2690, change: 25, arrivalsTonnes: 140, updatedLabel: 'Today' },
  { id: 'mr-8', commodity: 'Sugarcane', variety: 'Co-86032 (FRP+)', market: 'Mandya Sugar Mill', state: 'Karnataka', minPrice: 3150, modalPrice: 3400, maxPrice: 3550, change: 0, arrivalsTonnes: 890, updatedLabel: 'Today' },
  { id: 'mr-9', commodity: 'Cotton', variety: 'Long Staple Bt', market: 'Amravati Mandi', state: 'Maharashtra', minPrice: 6750, modalPrice: 7180, maxPrice: 7450, change: -85, arrivalsTonnes: 195, updatedLabel: 'Today' },
  { id: 'mr-10', commodity: 'Groundnut', variety: 'Bold Pod (Peanut)', market: 'Raichur APMC', state: 'Karnataka', minPrice: 6100, modalPrice: 6490, maxPrice: 6820, change: 110, arrivalsTonnes: 145, updatedLabel: 'Today' },
  { id: 'mr-11', commodity: 'Coffee', variety: 'Arabica Parchment', market: 'Chikkamagaluru Mkt', state: 'Karnataka', minPrice: 17800, modalPrice: 19200, maxPrice: 20400, change: 340, arrivalsTonnes: 75, updatedLabel: 'Today' },
  { id: 'mr-12', commodity: 'Arecanut', variety: 'Rashi Supari (Red)', market: 'Shivamogga APMC', state: 'Karnataka', minPrice: 44500, modalPrice: 48200, maxPrice: 51000, change: 520, arrivalsTonnes: 95, updatedLabel: 'Today' },
  { id: 'mr-13', commodity: 'Banana', variety: 'Yelakki / Robusta', market: 'Mysuru Fruit Mkt', state: 'Karnataka', minPrice: 1900, modalPrice: 2350, maxPrice: 2800, change: 70, arrivalsTonnes: 210, updatedLabel: 'Today' },
  { id: 'mr-14', commodity: 'Tomato', variety: 'Hybrid Grade A', market: 'Kolar APMC', state: 'Karnataka', minPrice: 1600, modalPrice: 2100, maxPrice: 2450, change: 180, arrivalsTonnes: 520, updatedLabel: 'Today' },
  { id: 'mr-15', commodity: 'Tur Dal', variety: 'Red Pigeon Pea', market: 'Kalaburagi APMC', state: 'Karnataka', minPrice: 9100, modalPrice: 9650, maxPrice: 10150, change: 140, arrivalsTonnes: 180, updatedLabel: 'Today' },
];

export const STORAGE_KEYS = {
  rentals: 'kisanmitra_rentals_v1',
  buySell: 'kisanmitra_buysell_v1',
  labour: 'kisanmitra_labour_v1',
  community: 'kisanmitra_community_v1',
  bookings: 'kisanmitra_bookings_v1',
  alerts: 'kisanmitra_price_alerts_v1',
  notifications: 'kisanmitra_notifications_v1',
} as const;

export function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
