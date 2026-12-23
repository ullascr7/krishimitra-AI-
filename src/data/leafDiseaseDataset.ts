import type { Language, LeafScanResult } from '../types/agri';

export type LeafCropId =
  | 'rice'
  | 'ragi'
  | 'coconut'
  | 'maize'
  | 'wheat'
  | 'jowar'
  | 'bajra'
  | 'sugarcane'
  | 'cotton'
  | 'groundnut'
  | 'coffee'
  | 'arecanut'
  | 'banana'
  | 'tomato'
  | 'tur-dal';

export type LeafDiseaseKind = 'healthy' | 'spotBlight' | 'rustOrange' | 'yellowing' | 'dryWilt';

export interface DiseaseEntry {
  diseaseLabel: string;
  severity: 'None' | 'Low' | 'Moderate' | 'High';
  summary: string;
  symptoms: string[];
  organicTreatment: string[];
  chemicalTreatment: string[];
  prevention: string[];
}

export interface LeafCropDatasetEntry {
  id: LeafCropId;
  label: string;
  shortName: string;
  localNames: { kn: string; hi: string };
  keywords: string[];
  diseases: Record<LeafDiseaseKind, DiseaseEntry>;
}

/**
 * Built-in offline pathology dataset covering all 15 requested Indian crops.
 * Written in plain, practical farmer language (no confusing textbook jargon).
 */
export const LEAF_CROP_DATASET: LeafCropDatasetEntry[] = [
  {
    id: 'rice',
    label: 'Rice (Paddy)',
    shortName: 'Rice',
    localNames: { kn: 'ಭತ್ತ', hi: 'धान' },
    keywords: ['rice', 'paddy', 'dhan', 'bhatta', 'sona'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Rice (Paddy) Leaf',
        severity: 'None',
        summary: 'Your paddy leaf looks bright green and strong. No spots, blast, or yellowing were detected.',
        symptoms: ['Clean green blade from base to tip', 'No brown diamond spots or dry edges'],
        organicTreatment: ['No spray needed — keep caring normally', 'Keep water shallow and fresh around roots'],
        chemicalTreatment: ['Do NOT spray any chemical medicine today', 'Save money and check again next week'],
        prevention: ['Keep field edges clean of weeds', 'Give urea in small splits instead of all at once'],
      },
      spotBlight: {
        diseaseLabel: 'Rice Brown Spot / Leaf Blast',
        severity: 'High',
        summary: 'Dark brown oval or diamond spots are showing on the paddy leaf. This spreads fast in wet, cloudy weather.',
        symptoms: ['Brown spots with pale gray or yellow center', 'Drying tips on older leaves'],
        organicTreatment: ['Spray Neem oil (1 spoon per litre water) in the evening', 'Drain standing water for 2 days to reduce dampness'],
        chemicalTreatment: ['Show shopkeeper: "Tricyclazole 75 WP" (about half gram per litre water)', 'Ask your local KVK farm officer before spraying'],
        prevention: ['Avoid putting too much urea fertilizer', 'Keep small spacing between paddy hills for airflow'],
      },
      rustOrange: {
        diseaseLabel: 'Rice Orange Leaf Streak',
        severity: 'Moderate',
        summary: 'Orange-brown streaks or dusty patches are appearing along the paddy leaf veins.',
        symptoms: ['Orange-yellow stripes running along leaf', 'Lower leaves drying faster than normal'],
        organicTreatment: ['Spray weak sour buttermilk water or Neem extract in the morning', 'Remove heavily yellow weeds around bunds'],
        chemicalTreatment: ['Show shopkeeper: "Hexaconazole" or "Propiconazole" (1 ml per litre water)', 'Confirm dose with your nearest KVK officer'],
        prevention: ['Use certified paddy seeds next season', 'Add potash (MOP) manure for stronger leaves'],
      },
      yellowing: {
        diseaseLabel: 'Rice Leaf Yellowing (Food Need)',
        severity: 'Low',
        summary: 'The paddy leaf is turning light yellow-green. Usually this means the crop needs nitrogen or zinc food.',
        symptoms: ['Pale yellow color across leaf surface', 'Slow plant growth compared to nearby hills'],
        organicTreatment: ['Spread well-rotted cow dung compost or Jeevamrut near roots', 'Avoid deep water logging'],
        chemicalTreatment: ['Give a light split dose of Urea + Zinc Sulphate (ask farm store)', 'Check Soil Health Card or KVK before extra dosing'],
        prevention: ['Split urea into 3 small doses during crop growth', 'Add green manure before planting'],
      },
      dryWilt: {
        diseaseLabel: 'Rice Leaf Drying / Tip Burn',
        severity: 'Moderate',
        summary: 'Pale dry brown edges or burnt tips are visible on the paddy leaf from heat, blight, or salt stress.',
        symptoms: ['Whitish-brown dry edges along leaf blade', 'Leaves curling during hot afternoons'],
        organicTreatment: ['Keep 2–3 cm cool water level during hot days', 'Pause urea until leaves recover fresh green color'],
        chemicalTreatment: ['If spreading fast in rain, ask KVK about "Copper Oxychloride" spray', 'Verify with farm officer before spraying'],
        prevention: ['Refresh standing water so soil does not turn salty', 'Use balanced potash manure'],
      },
    },
  },
  {
    id: 'ragi',
    label: 'Ragi (Finger Millet)',
    shortName: 'Ragi',
    localNames: { kn: 'ರಾಗಿ', hi: 'रागी' },
    keywords: ['ragi', 'millet', 'finger'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Ragi Leaf',
        severity: 'None',
        summary: 'Great news! Your ragi leaf is clean, deep green, and healthy with no blast or spot damage.',
        symptoms: ['Smooth green leaf blades', 'No spindle-shaped brown patches'],
        organicTreatment: ['No medicine needed right now', 'Continue normal weeding and light watering'],
        chemicalTreatment: ['Do NOT spend money on chemical spray', 'Inspect leaves once a week after rains'],
        prevention: ['Sow ragi rows with clean spacing for sunlight', 'Keep bunds free of wild grass'],
      },
      spotBlight: {
        diseaseLabel: 'Ragi Blast Leaf Spot',
        severity: 'High',
        summary: 'Gray-brown pointed spots are visible on the ragi leaf. Cool, rainy weather makes blast spread quickly.',
        symptoms: ['Brown oval spots with gray centers', 'Spots joining to dry out the leaf tip'],
        organicTreatment: ['Spray Neem oil mix (5 ml per litre water) in cool evening hours', 'Mix Trichoderma powder in compost near roots'],
        chemicalTreatment: ['Show shopkeeper: "Carbendazim" or "Tricyclazole" (1 g per litre water)', 'Check with KVK officer before spraying'],
        prevention: ['Pick blast-safe ragi varieties (like GPU-28) next season', 'Do not apply heavy urea after rains'],
      },
      rustOrange: {
        diseaseLabel: 'Ragi Orange Rust Spots',
        severity: 'Moderate',
        summary: 'Small orange-brown raised dots appear on the leaf surface, reducing plant strength.',
        symptoms: ['Dusty orange-brown dots on older leaves', 'Light yellow ring around spots'],
        organicTreatment: ['Spray mild sulfur water mix in the morning', 'Remove severely dried bottom leaves'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Verify label instructions with local KVK'],
        prevention: ['Rotate ragi with beans or groundnut next year', 'Keep rows open for breeze'],
      },
      yellowing: {
        diseaseLabel: 'Ragi Leaf Yellowing (Nutrient Need)',
        severity: 'Low',
        summary: 'Leaves are looking pale yellow, which often means low nitrogen or dry, hungry soil.',
        symptoms: ['Faded yellow-green leaves', 'Shorter stalks than healthy plants'],
        organicTreatment: ['Top-dress with vermicompost or cow dung manure', 'Give light evening watering if soil is cracked'],
        chemicalTreatment: ['Give a small split urea dose (ask store for acre amount)', 'Always check local KVK advice first'],
        prevention: ['Mix compost into soil before sowing', 'Harvest rainwater in small field furrows'],
      },
      dryWilt: {
        diseaseLabel: 'Ragi Leaf Scorch / Dryness',
        severity: 'Low',
        summary: 'Leaf tips look dry and pale brown from hot winds or lack of moisture.',
        symptoms: ['Dry brownish tips curving downward', 'Stiff brittle leaf feel'],
        organicTreatment: ['Water lightly in the evening', 'Spread dry stalks between rows to keep soil cool'],
        chemicalTreatment: ['No pesticide needed for heat dryness', 'Focus on water and compost care'],
        prevention: ['Sow on time before peak dry spells', 'Keep soil covered with mulch'],
      },
    },
  },
  {
    id: 'coconut',
    label: 'Coconut',
    shortName: 'Coconut',
    localNames: { kn: 'ತೆಂಗಿನಕಾಯಿ', hi: 'नारियल' },
    keywords: ['coconut', 'coco', 'palm', 'thengu', 'nariyal'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Coconut Frond',
        severity: 'None',
        summary: 'Your coconut leaf looks glossy green and strong with no blight spots or yellowing.',
        symptoms: ['Firm dark green leaflets', 'No dried brown streaks or dead tips'],
        organicTreatment: ['No spray needed — keep basin clean', 'Keep mulch ring around trunk to hold moisture'],
        chemicalTreatment: ['Do NOT apply chemical sprays right now', 'Check crown once a month'],
        prevention: ['Give regular water around the root ring in summer', 'Add compost + salt/boron once a year'],
      },
      spotBlight: {
        diseaseLabel: 'Coconut Grey Leaf Blight',
        severity: 'Moderate',
        summary: 'Brown-gray oval spots with dark borders are showing on coconut leaflets.',
        symptoms: ['Small gray-brown patches turning dry', 'Older lower fronds drying faster'],
        organicTreatment: ['Cut and remove badly dried lower fronds away from trees', 'Spray 1% Bordeaux mixture if spots spread widely'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" or "Copper Oxychloride" (2 g per litre)', 'Consult local KVK/Horticulture officer first'],
        prevention: ['Add potash manure (wood ash or MOP) to strengthen leaves', 'Improve drainage around palm basin'],
      },
      rustOrange: {
        diseaseLabel: 'Coconut Orange-Brown Leaf Spot',
        severity: 'Moderate',
        summary: 'Orange-brown specks and streaks are spreading across leaflets, weakening nut growth.',
        symptoms: ['Rusty orange-brown speckles along leaflets', 'Yellowing near spotted zones'],
        organicTreatment: ['Trim infected dry leaflets cleanly', 'Feed Neem cake + cow dung compost in basin'],
        chemicalTreatment: ['Ask farm store for "Copper Oxychloride" (check KVK dose first)', 'Ensure trunk base stays dry'],
        prevention: ['Maintain proper spacing and sunlight between palms', 'Keep garden clean of fallen dead leaves'],
      },
      yellowing: {
        diseaseLabel: 'Coconut Leaf Yellowing (Nutrition)',
        severity: 'Moderate',
        summary: 'Fronds are turning yellow from lack of magnesium, potash, or poor root water drainage.',
        symptoms: ['Bright yellow older leaflets while veins stay faintly green', 'Smaller tender coconuts'],
        organicTreatment: ['Add 25–40 kg farmyard compost + 2 kg Neem cake per palm', 'Mulch basin with dried coconut husks'],
        chemicalTreatment: ['Ask KVK about Magnesium Sulphate (500 g/palm) & Potash', 'Check roots for standing water first'],
        prevention: ['Avoid water stagnation around coconut base', 'Apply balanced palm feed twice a year'],
      },
      dryWilt: {
        diseaseLabel: 'Coconut Leaf Drying / Tip Burn',
        severity: 'High',
        summary: 'Large pale brown dried patches are spreading across the coconut leaf from heat, drought, or root stress.',
        symptoms: ['Dry papery brown leaflet tips', 'Drooping outer fronds'],
        organicTreatment: ['Give drip watering in the root zone daily during summer', 'Cover basin with dry husks and leaves'],
        chemicalTreatment: ['Consult Horticulture / KVK officer if inner crown leaves also droop', 'Avoid harsh chemicals without root check'],
        prevention: ['Build water harvesting pits between palm rows', 'Keep root zone cool and shaded'],
      },
    },
  },
  {
    id: 'maize',
    label: 'Maize (Corn)',
    shortName: 'Maize',
    localNames: { kn: 'ಮೆಕ್ಕೆಜೋಳ', hi: 'मक्का' },
    keywords: ['maize', 'corn', 'makka', 'jola'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Maize (Corn) Leaf',
        severity: 'None',
        summary: 'Your maize leaf looks clean, wide, and vibrant green. No blight stripes or rust dots were seen.',
        symptoms: ['Bright even green color', 'No long brown cigar-shaped spots'],
        organicTreatment: ['No spray required today', 'Keep soil lightly moist around roots'],
        chemicalTreatment: ['No chemical spray needed', 'Walk field edges weekly to watch for pests'],
        prevention: ['Remove weeds between maize rows', 'Watch inside leaf whorl for armyworm caterpillars'],
      },
      spotBlight: {
        diseaseLabel: 'Maize Northern Leaf Blight',
        severity: 'High',
        summary: 'Long tan or brown spots are forming along the maize leaf. Left untreated, cobs fill smaller.',
        symptoms: ['Long dry brown-gray patches on leaf', 'Yellow halo around dark edges'],
        organicTreatment: ['Pick off badly affected lower leaves', 'Spray Neem oil (5 ml per litre) early morning'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre) or "Azoxystrobin"', 'Confirm spray timing with local KVK officer'],
        prevention: ['Rotate maize with pulses next season', 'Do not leave diseased stalks in field after harvest'],
      },
      rustOrange: {
        diseaseLabel: 'Maize Common Orange Rust',
        severity: 'Moderate',
        summary: 'Reddish-orange powdery bumps are visible on the maize leaf surface.',
        symptoms: ['Raised orange-brown dots on both sides of leaf', 'Powdery rust rubs off on fingers'],
        organicTreatment: ['Spray weak sulfur water mix when cool', 'Add compost/potash to toughen leaf blades'],
        chemicalTreatment: ['Show shopkeeper: "Propiconazole" (1 ml per litre water)', 'Verify with your local KVK officer first'],
        prevention: ['Choose rust-resistant hybrid seeds next season', 'Sow on time before cool damp spells'],
      },
      yellowing: {
        diseaseLabel: 'Maize Yellowing (Nitrogen / Water Need)',
        severity: 'Low',
        summary: 'Maize leaves are turning pale yellow, often starting from the center vein — a sign the crop wants food.',
        symptoms: ['Yellowing V-shape from leaf tip downward', 'Lower older leaves turning pale first'],
        organicTreatment: ['Apply cow dung compost or Jeevamrut near plant base', 'Ensure water reaches roots without flooding'],
        chemicalTreatment: ['Give a split dose of Urea (ask store for acre dose)', 'Check soil moisture before applying'],
        prevention: ['Feed maize in 2–3 splits during growth', 'Keep drains open after heavy rain'],
      },
      dryWilt: {
        diseaseLabel: 'Maize Leaf Scorch / Dryness',
        severity: 'Moderate',
        summary: 'Leaf margins are turning pale brown and dry from strong heat or dry soil.',
        symptoms: ['Dry curled leaf margins', 'Leaves rolling up like pipes in midday sun'],
        organicTreatment: ['Water in the evening immediately', 'Add dry straw mulch between rows'],
        chemicalTreatment: ['No fungicide needed for sun scorch', 'Check roots for grubs if plants wilt even in wet soil'],
        prevention: ['Keep steady soil moisture during tasseling and cob fill', 'Water after 5 PM'],
      },
    },
  },
  {
    id: 'wheat',
    label: 'Wheat',
    shortName: 'Wheat',
    localNames: { kn: 'ಗೋಧಿ', hi: 'गेहूँ' },
    keywords: ['wheat', 'gehu', 'godhi'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Wheat Leaf',
        severity: 'None',
        summary: 'Your wheat leaf is clean and healthy green with no orange rust dust or blight spots.',
        symptoms: ['Even healthy green leaf blade', 'No powdery orange dots or stripes'],
        organicTreatment: ['No medicine needed today', 'Maintain regular light watering at grain fill'],
        chemicalTreatment: ['Do NOT spray chemicals on healthy wheat', 'Check again in 7 days'],
        prevention: ['Avoid excess nitrogen fertilizer', 'Keep field clean of grassy weeds'],
      },
      spotBlight: {
        diseaseLabel: 'Wheat Brown Leaf Blight',
        severity: 'Moderate',
        summary: 'Dark brown spots are appearing on the wheat blade, reducing green area needed for filling grains.',
        symptoms: ['Oval brown spots with yellow border', 'Tips turning dry early'],
        organicTreatment: ['Spray Neem oil mix (5 ml per litre) in cool morning hours', 'Avoid watering directly on top of leaves'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Always confirm with local KVK officer first'],
        prevention: ['Sow healthy treated wheat seeds', 'Rotate wheat with legume crops'],
      },
      rustOrange: {
        diseaseLabel: 'Wheat Orange Leaf Rust',
        severity: 'High',
        summary: 'Orange-brown powdery dust spots are growing on the wheat leaf — the classic wheat rust sign.',
        symptoms: ['Orange powdery dots scattered across leaf', 'Yellow halo patches around the dots'],
        organicTreatment: ['Spray mild sulfur water mix in cool morning hours', 'Add wood ash / potash manure for stronger stalks'],
        chemicalTreatment: ['Show shopkeeper: "Propiconazole" spray (1 ml per litre water)', 'Ask your local KVK officer before spraying'],
        prevention: ['Buy rust-resistant wheat seeds (like HD-3086) next season', 'Sow on time and skip excess urea'],
      },
      yellowing: {
        diseaseLabel: 'Wheat Leaf Yellowing (Stripe / Food Need)',
        severity: 'Moderate',
        summary: 'Leaves are looking pale yellow. Could be low soil food or early yellow rust in cool mornings.',
        symptoms: ['Pale yellowish blades or faint yellow lines', 'Slow plant vigor'],
        organicTreatment: ['Apply compost or liquid Jeevamrut along irrigation channel', 'Check under leaf for yellow dust'],
        chemicalTreatment: ['If yellow dust rubs off on fingers, ask KVK about "Propiconazole" immediately', 'Otherwise give light urea split'],
        prevention: ['Keep field edges clear', 'Do balanced NPK feeding'],
      },
      dryWilt: {
        diseaseLabel: 'Wheat Tip Burn / Dryness',
        severity: 'Low',
        summary: 'Tips and outer edges are drying pale brown from hot wind or dry soil during grain growth.',
        symptoms: ['Dry crisp tan leaf tips', 'Slight curling in warm afternoon'],
        organicTreatment: ['Give one light evening irrigation to cool plants', 'Avoid heavy watering on windy days'],
        chemicalTreatment: ['No pesticide needed for dry heat tips', 'Maintain proper moisture at milking stage'],
        prevention: ['Mulch where possible', 'Follow timely winter irrigation schedule'],
      },
    },
  },
  {
    id: 'jowar',
    label: 'Jowar (Sorghum)',
    shortName: 'Jowar',
    localNames: { kn: 'ಜೋಳ', hi: 'ज्वार' },
    keywords: ['jowar', 'sorghum', 'jola', 'jawar'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Jowar (Sorghum) Leaf',
        severity: 'None',
        summary: 'Your jowar leaf is bright green and firm with no leaf spot or rust damage detected.',
        symptoms: ['Clean green leaves with bright midrib', 'No reddish or brown blotches'],
        organicTreatment: ['No spray needed right now', 'Continue normal inter-cultivation'],
        chemicalTreatment: ['Save money — no chemical needed today', 'Check weekly after rain'],
        prevention: ['Keep spacing good between rows', 'Clear weeds around plot borders'],
      },
      spotBlight: {
        diseaseLabel: 'Jowar Red/Brown Leaf Spot',
        severity: 'Moderate',
        summary: 'Reddish-brown blotches are appearing along the jowar leaf surface.',
        symptoms: ['Long brown-red spots along veins', 'Pale tan centers in older patches'],
        organicTreatment: ['Remove severely spotted lower leaves', 'Spray Neem oil (5 ml per litre) in the evening'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Verify with local KVK officer before spraying'],
        prevention: ['Rotate jowar with groundnut or tur dal', 'Destroy old infected stalks after harvest'],
      },
      rustOrange: {
        diseaseLabel: 'Jowar Orange Leaf Rust',
        severity: 'Moderate',
        summary: 'Orange-brown powdery dots are developing on the sorghum leaves.',
        symptoms: ['Small rusty bumps on upper/lower surface', 'Yellowing near heavily dotted areas'],
        organicTreatment: ['Spray weak sulfur water mix on cool mornings', 'Strengthen stalks with potash compost'],
        chemicalTreatment: ['Ask store for "Propiconazole" or "Mancozeb" (check KVK dose)', 'Spray only if spreading fast'],
        prevention: ['Use disease-tolerant jowar varieties', 'Avoid late planting'],
      },
      yellowing: {
        diseaseLabel: 'Jowar Leaf Yellowing (Downy / Food)',
        severity: 'Low',
        summary: 'Yellow pale patches are showing — often low nitrogen or mild downy mildew in wet weather.',
        symptoms: ['Pale yellow-green strips on young leaves', 'Reduced vigor'],
        organicTreatment: ['Add compost or cow dung slurry near roots', 'Improve soil drainage if wet'],
        chemicalTreatment: ['Check with KVK officer if white powder appears under leaf', 'Otherwise give light urea split'],
        prevention: ['Use treated certified seeds', 'Avoid low waterlogged corners'],
      },
      dryWilt: {
        diseaseLabel: 'Jowar Dry Tip Scorch',
        severity: 'Low',
        summary: 'Leaf edges look dry brown from heat and dry wind.',
        symptoms: ['Scorched dry leaf margins', 'Slight rolling in afternoon heat'],
        organicTreatment: ['Water gently in the evening if possible', 'Keep soil covered with dry residue'],
        chemicalTreatment: ['No spray needed for dry weather scorch', 'Focus on conserving soil water'],
        prevention: ['Use inter-row hoeing to crack crust and hold dew', 'Grow drought-hardy jowar lines'],
      },
    },
  },
  {
    id: 'bajra',
    label: 'Bajra (Pearl Millet)',
    shortName: 'Bajra',
    localNames: { kn: 'ಸಜ್ಜೆ', hi: 'बाजरा' },
    keywords: ['bajra', 'pearl', 'sajje'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Bajra Leaf',
        severity: 'None',
        summary: 'Your bajra leaf is healthy green and strong with no downy mildew or rust spots.',
        symptoms: ['Firm green blade', 'No yellow stripes or dusty orange dots'],
        organicTreatment: ['No spray required', 'Keep normal weeding between rows'],
        chemicalTreatment: ['No chemical medicine needed', 'Recheck next week'],
        prevention: ['Maintain clean field edges', 'Rotate with pulses next season'],
      },
      spotBlight: {
        diseaseLabel: 'Bajra Leaf Spot / Blast',
        severity: 'Moderate',
        summary: 'Small brown-gray spots are visible on the pearl millet leaves.',
        symptoms: ['Dark brown dots with yellow edge', 'Older lower leaves drying out'],
        organicTreatment: ['Spray Neem oil water (5 ml per litre) in evening', 'Keep canopy open for sunlight'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Ask local KVK officer before spraying'],
        prevention: ['Use clean certified seeds', 'Remove dead crop residue after harvest'],
      },
      rustOrange: {
        diseaseLabel: 'Bajra Orange Rust',
        severity: 'Moderate',
        summary: 'Orange-brown rusty bumps are scattered on the leaf blade.',
        symptoms: ['Powdery orange-brown dots', 'Leaf turning yellowish between dots'],
        organicTreatment: ['Spray mild sulfur mix in cool morning', 'Feed wood ash/compost to build strength'],
        chemicalTreatment: ['Ask farm store for "Mancozeb" (2 g per litre) after checking with KVK', 'Spray once only if spreading'],
        prevention: ['Sow early with good spacing', 'Avoid excess urea'],
      },
      yellowing: {
        diseaseLabel: 'Bajra Yellowing / Downy Mildew Watch',
        severity: 'Moderate',
        summary: 'Yellow pale stripes are showing — watch underneath leaves for white powdery growth.',
        symptoms: ['Yellow streaks from base toward tip', 'Weak stunted growth'],
        organicTreatment: ['Pull out badly twisted yellow plants so it does not spread', 'Feed compost to healthy plants'],
        chemicalTreatment: ['Consult KVK officer about "Metalaxyl" if white powder is under leaves', 'Do not ignore spreading patches'],
        prevention: ['Always buy disease-resistant bajra seeds', 'Practice 2-year crop rotation'],
      },
      dryWilt: {
        diseaseLabel: 'Bajra Dry Edge Burn',
        severity: 'Low',
        summary: 'Dry pale brown margins show mild heat or moisture stress.',
        symptoms: ['Crisp tan tips', 'Mild wilting in midday heat'],
        organicTreatment: ['Give light evening watering if available', 'Mulch soil between rows'],
        chemicalTreatment: ['No pesticide needed', 'Conserve soil moisture'],
        prevention: ['Deep plough before rains to store water', 'Space rows cleanly'],
      },
    },
  },
  {
    id: 'sugarcane',
    label: 'Sugarcane',
    shortName: 'Sugarcane',
    localNames: { kn: 'ಕಬ್ಬು', hi: 'गन्ना' },
    keywords: ['sugarcane', 'cane', 'kabbu', 'ganna'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Sugarcane Leaf',
        severity: 'None',
        summary: 'Your sugarcane leaf looks deep green, lush, and strong with no red rot streaks or yellowing.',
        symptoms: ['Even bright green leaf blades', 'Clean healthy central midrib'],
        organicTreatment: ['No spray needed today', 'Keep dry trash mulch between rows'],
        chemicalTreatment: ['Do NOT spray chemicals on healthy cane', 'Inspect lower stalk monthly'],
        prevention: ['Keep field drains open during monsoon', 'Use healthy disease-free setts'],
      },
      spotBlight: {
        diseaseLabel: 'Sugarcane Eye Spot / Red Rot Watch',
        severity: 'High',
        summary: 'Reddish-brown streaks or oval spots appear on the leaf. Check stalk base for red discoloration.',
        symptoms: ['Dark brown-reddish spots along veins', 'Yellow streaks spreading from spots'],
        organicTreatment: ['Remove and burn severely spotted lower leaves', 'Ensure excess water drains out immediately'],
        chemicalTreatment: ['Ask local KVK/Sugar mill officer about "Carbendazim" or "Mancozeb"', 'Check stalk inside if leaves droop'],
        prevention: ['Use hot-water-treated healthy cane setts', 'Rotate cane with pulses or paddy'],
      },
      rustOrange: {
        diseaseLabel: 'Sugarcane Orange-Brown Rust',
        severity: 'Moderate',
        summary: 'Orange-brown specks are clustered along the cane leaf blade.',
        symptoms: ['Tiny raised orange-brown bumps', 'Yellow-brown streak around clusters'],
        organicTreatment: ['Remove old heavily infected bottom leaves', 'Add potash compost for thicker leaves'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre) or "Propiconazole"', 'Confirm dose with KVK officer'],
        prevention: ['Keep wide row spacing for air drying', 'Avoid waterlogging'],
      },
      yellowing: {
        diseaseLabel: 'Sugarcane Yellow Leaf / Iron Need',
        severity: 'Moderate',
        summary: 'Leaves are turning bright pale yellow — common in alkaline soil or low iron/nitrogen.',
        symptoms: ['Yellowing blade with faint green or pale yellow midrib', 'Slow cane height gain'],
        organicTreatment: ['Apply cow dung compost + pressmud around cane rows', 'Feed Jeevamrut with irrigation'],
        chemicalTreatment: ['Ask KVK about Ferrous Sulphate (iron) + Urea foliar spray', 'Check soil pH at nearest centre'],
        prevention: ['Add organic matter each season', 'Avoid excess salty borewell water'],
      },
      dryWilt: {
        diseaseLabel: 'Sugarcane Leaf Scorch / Dryness',
        severity: 'Moderate',
        summary: 'Wide brown dry edges are spreading from heat stress, low water, or root borers.',
        symptoms: ['Straw-brown dry leaf margins', 'Leaves curling tightly in sun'],
        organicTreatment: ['Water generously in the evening furrow', 'Cover soil with sugarcane trash mulch'],
        chemicalTreatment: ['If soil is wet yet cane still dries, ask KVK to check roots for white grubs', 'No leaf spray needed for heat'],
        prevention: ['Keep consistent furrow/drip watering', 'Trash mulching saves 30% water'],
      },
    },
  },
  {
    id: 'cotton',
    label: 'Cotton',
    shortName: 'Cotton',
    localNames: { kn: 'ಹತ್ತಿ', hi: 'कपास' },
    keywords: ['cotton', 'kapas', 'hatti'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Cotton Leaf',
        severity: 'None',
        summary: 'Your cotton leaf looks healthy green and broad with no curl, red blight, or spot holes.',
        symptoms: ['Clean broad green lobes', 'No dark brown spots or yellow veins'],
        organicTreatment: ['No spray needed right now', 'Hang yellow sticky traps to watch for whiteflies'],
        chemicalTreatment: ['Do NOT spray pesticides unnecessarily', 'Check leaf undersides weekly'],
        prevention: ['Keep border weeds cleared', 'Maintain steady light watering'],
      },
      spotBlight: {
        diseaseLabel: 'Cotton Brown Leaf Spot',
        severity: 'Moderate',
        summary: 'Round brown spots with purple or yellow borders are visible on the cotton leaf.',
        symptoms: ['Circular brown spots that can tear into small holes', 'Premature leaf fall'],
        organicTreatment: ['Spray Neem oil (5 ml per litre water) in cool evening', 'Remove heavily spotted bottom leaves'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre) or "Copper Oxychloride"', 'Check with local KVK officer first'],
        prevention: ['Avoid overhead spraying', 'Rotate cotton with soybean, maize, or tur dal'],
      },
      rustOrange: {
        diseaseLabel: 'Cotton Rust / Reddening Spot',
        severity: 'Moderate',
        summary: 'Orange-red spots and dusty patches are visible on the cotton leaf.',
        symptoms: ['Rusty orange-red speckles', 'Edges turning slightly bronze'],
        organicTreatment: ['Spray mild sulfur mix or Neem soap solution', 'Feed potash manure to reduce leaf reddening'],
        chemicalTreatment: ['Ask KVK officer about "Propiconazole" or Magnesium Sulphate spray', 'Confirm exact dose for crop stage'],
        prevention: ['Balanced NPK + potash prevents reddening', 'Keep good spacing between plants'],
      },
      yellowing: {
        diseaseLabel: 'Cotton Yellowing / Sucking Pest Watch',
        severity: 'Moderate',
        summary: 'Yellow patches are showing — often from hungry soil or tiny sucking bugs (jassids/whiteflies) under the leaf.',
        symptoms: ['Pale yellowing across leaf surface', 'Check underside for tiny jumping green or white flies'],
        organicTreatment: ['Spray Neem oil + mild soap (5 ml per litre) focusing under leaves', 'Put 8 yellow sticky cards per acre'],
        chemicalTreatment: ['If pests are heavy, ask KVK officer for safe sucking-pest spray', 'Do not overuse strong poisons'],
        prevention: ['Grow marigold/maize border plants', 'Avoid too much urea which makes leaves soft for bugs'],
      },
      dryWilt: {
        diseaseLabel: 'Cotton Leaf Burn / Heat Stress',
        severity: 'Moderate',
        summary: 'Dry crisp brown edges show cotton is feeling heat or dry-soil stress.',
        symptoms: ['Curling burnt edges', 'Drooping leaves in hot afternoon'],
        organicTreatment: ['Give evening drip irrigation', 'Spread dry straw between rows to cool soil'],
        chemicalTreatment: ['No fungicide needed for heat burn', 'Check for stem/root wilt if entire plant droops'],
        prevention: ['Mulch cotton rows before peak heat', 'Use drip watering during boll formation'],
      },
    },
  },
  {
    id: 'groundnut',
    label: 'Groundnut (Peanut)',
    shortName: 'Groundnut',
    localNames: { kn: 'ಕಡಲೆಕಾಯಿ', hi: 'मूँगफली' },
    keywords: ['groundnut', 'peanut', 'kadale', 'moongfali', 'mungfali'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Groundnut Leaf',
        severity: 'None',
        summary: 'Your groundnut leaf is lush green and clean with no tikka spots or orange rust bumps.',
        symptoms: ['Clean smooth green leaflets', 'No dark black-brown round rings'],
        organicTreatment: ['No spray needed today', 'Keep weeds cleared near pegging zone'],
        chemicalTreatment: ['Do NOT spray chemicals right now', 'Check leaves weekly after rain'],
        prevention: ['Apply gypsum at flowering for healthy pods', 'Rotate with millets or maize'],
      },
      spotBlight: {
        diseaseLabel: 'Groundnut Tikka Leaf Spot',
        severity: 'High',
        summary: 'Dark brown circular spots with bright yellow rings (Tikka disease) are showing on leaflets.',
        symptoms: ['Round dark brown/black spots on leaflets', 'Yellow ring around each spot'],
        organicTreatment: ['Spray Neem oil (5 ml per litre) in evening every 7 days', 'Remove fallen diseased leaves'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g/L) or "Carbendazim" (1 g/L)', 'Confirm dose with your KVK officer first'],
        prevention: ['Pick Tikka-tolerant varieties next season', 'Avoid sowing groundnut in the same plot every year'],
      },
      rustOrange: {
        diseaseLabel: 'Groundnut Orange Rust',
        severity: 'High',
        summary: 'Raised orange-reddish dots are growing on the groundnut leaf, shrinking pod yield if left alone.',
        symptoms: ['Bright orange-brown raised bumps', 'Leaves drying brown while still attached'],
        organicTreatment: ['Spray mild sulfur water mix in the cool morning', 'Keep crop airy and dry'],
        chemicalTreatment: ['Show shopkeeper: "Hexaconazole" or "Mancozeb" (ask KVK for acre dose)', 'Act quickly if spreading'],
        prevention: ['Destroy leftover infected stalks after harvest', 'Sow on time before peak wet season'],
      },
      yellowing: {
        diseaseLabel: 'Groundnut Yellowing (Iron / Nitrogen Need)',
        severity: 'Low',
        summary: 'Yellow pale leaves are common when calcareous/alkaline soil locks up iron.',
        symptoms: ['Pale yellow top young leaves', 'Veins look faint green while leaf turns yellow'],
        organicTreatment: ['Mix cow dung compost + Trichoderma near root zone', 'Water gently without pooling'],
        chemicalTreatment: ['Ask KVK about Ferrous Sulphate (iron) + mild lime-free feed spray', 'Check soil pH test'],
        prevention: ['Add generous compost before sowing', 'Ensure smooth field drainage'],
      },
      dryWilt: {
        diseaseLabel: 'Groundnut Leaf Scorch / Dryness',
        severity: 'Low',
        summary: 'Dry brown margins indicate moisture shortage or hot wind scorch.',
        symptoms: ['Tan dry leaflet tips', 'Folded leaflets in bright afternoon'],
        organicTreatment: ['Give light evening sprinkler/drip watering', 'Mulch rows with dry stalks'],
        chemicalTreatment: ['No spray needed for dry weather tips', 'Keep moisture steady during pod filling'],
        prevention: ['Apply gypsum and compost for better water holding', 'Water after 5 PM'],
      },
    },
  },
  {
    id: 'coffee',
    label: 'Coffee',
    shortName: 'Coffee',
    localNames: { kn: 'ಕಾಫಿ', hi: 'कॉफ़ी' },
    keywords: ['coffee', 'kafi', 'arabica', 'robusta'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Coffee Leaf',
        severity: 'None',
        summary: 'Your coffee leaf looks glossy dark green and healthy with no orange rust powder or eye spots.',
        symptoms: ['Shiny deep green waxy leaf', 'No powdery orange spots underneath'],
        organicTreatment: ['No spray needed today', 'Maintain healthy shade trees above coffee plants'],
        chemicalTreatment: ['Do NOT apply chemical sprays now', 'Check undersides once every 2 weeks'],
        prevention: ['Prune crowded branches for good air circulation', 'Mulch base with fallen shade leaves'],
      },
      spotBlight: {
        diseaseLabel: 'Coffee Brown Eye Spot',
        severity: 'Moderate',
        summary: 'Brown circular spots with lighter tan centers are showing on coffee leaves.',
        symptoms: ['Brown round spots with gray-tan middle', 'Yellow ring around some spots'],
        organicTreatment: ['Improve shade balance and add rich organic compost', 'Spray 1% Bordeaux mixture if spots spread widely'],
        chemicalTreatment: ['Ask Coffee Board / KVK officer about "Copper Oxychloride" spray', 'Verify safe pre-harvest gap'],
        prevention: ['Avoid water stress in young plants', 'Maintain good balanced shade'],
      },
      rustOrange: {
        diseaseLabel: 'Coffee Leaf Rust (Orange Powder)',
        severity: 'High',
        summary: 'Classic orange-yellow powdery rust patches are showing — a serious coffee disease if left untreated.',
        symptoms: ['Bright yellow-orange spots', 'Orange powder visible on leaf underside'],
        organicTreatment: ['Prune heavily infected twigs and clear fallen leaves', 'Spray 0.5% Bordeaux mixture before/after monsoon'],
        chemicalTreatment: ['Show shopkeeper: "Copper Oxychloride" or "Hexaconazole" — confirm exact dose with Coffee Board / KVK first', 'Spray undersides thoroughly'],
        prevention: ['Choose rust-resistant varieties (like Chandragiri)', 'Maintain open canopy airflow'],
      },
      yellowing: {
        diseaseLabel: 'Coffee Leaf Yellowing (Nutrient / Shade)',
        severity: 'Low',
        summary: 'Yellowing coffee leaves usually mean low magnesium/nitrogen or too much direct hot sun.',
        symptoms: ['Pale yellow-green leaves', 'Older leaves yellowing between veins'],
        organicTreatment: ['Add compost + Neem cake around drip line', 'Adjust overhead shade branches'],
        chemicalTreatment: ['Ask Coffee Board / KVK about foliar NPK + Magnesium feed', 'Test soil pH once a year'],
        prevention: ['Keep rich leaf-litter mulch under bushes', 'Lime sour soil after testing'],
      },
      dryWilt: {
        diseaseLabel: 'Coffee Leaf Tip Burn / Sun Scorch',
        severity: 'Low',
        summary: 'Brown dry edges suggest hot direct sunlight, dry wind, or shallow root dryness.',
        symptoms: ['Dry crisp brown leaf margins', 'Bleached dry patches facing sun'],
        organicTreatment: ['Water gently around root circle in summer', 'Increase mulch thickness and shade'],
        chemicalTreatment: ['No fungicide needed for sun scorch', 'Focus on shade and moisture'],
        prevention: ['Keep even shade canopy before summer months', 'Protect young bushes with temporary thatch'],
      },
    },
  },
  {
    id: 'arecanut',
    label: 'Arecanut (Betel Nut)',
    shortName: 'Arecanut',
    localNames: { kn: 'ಅಡಿಕೆ', hi: 'सुपारी' },
    keywords: ['arecanut', 'areca', 'betel', 'adike', 'supari'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Arecanut Leaf',
        severity: 'None',
        summary: 'Your arecanut frond looks lush deep green and healthy with no yellow leaf disease or blight spots.',
        symptoms: ['Rich dark green leaflets', 'No yellow-orange streaks or dried brown tips'],
        organicTreatment: ['No spray needed right now', 'Keep basin mulched with green leaves & compost'],
        chemicalTreatment: ['No chemical sprays needed today', 'Inspect bunches and crown monthly'],
        prevention: ['Keep drainage trenches deep and clean during monsoon', 'Feed balanced organic compost yearly'],
      },
      spotBlight: {
        diseaseLabel: 'Arecanut Leaf Spot / Blight',
        severity: 'Moderate',
        summary: 'Dark brown oval spots with yellow edges are visible on the arecanut leaflets.',
        symptoms: ['Small dark brown patches drying at center', 'Yellow ring around older spots'],
        organicTreatment: ['Cut and remove badly dried lower fronds away from plantation', 'Spray 1% Bordeaux mixture in damp weather'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g/L) or "Copper Oxychloride"', 'Ask local KVK / Horticulture officer first'],
        prevention: ['Ensure deep drains to stop root waterlogging', 'Add potash manure for stronger leaves'],
      },
      rustOrange: {
        diseaseLabel: 'Arecanut Orange-Brown Leaf Streak',
        severity: 'Moderate',
        summary: 'Rusty orange-brown speckling is visible on leaflets, weakening nut bunch fill.',
        symptoms: ['Orange-brown specks along leaflet length', 'Premature yellowing near tip'],
        organicTreatment: ['Trim severely affected old leaves cleanly', 'Add Neem cake + well-rotted compost in root ring'],
        chemicalTreatment: ['Consult Horticulture officer about Bordeaux or "Copper Oxychloride" spray', 'Avoid spraying during heavy rain'],
        prevention: ['Space palms cleanly for sunlight', 'Clear fallen rotting leaves'],
      },
      yellowing: {
        diseaseLabel: 'Arecanut Yellowing (YLD / Nutrition)',
        severity: 'High',
        summary: 'Leaflets are turning bright yellow starting from the tip — check both soil nutrition and drainage carefully.',
        symptoms: ['Yellowing from leaflet tips inward', 'Smaller crowns or reduced nut size'],
        organicTreatment: ['Dig clean drainage channels immediately', 'Feed 12–15 kg organic compost + 2 kg Neem cake per palm'],
        chemicalTreatment: ['Ask Horticulture / KVK officer about Magnesium Sulphate + Boron + Potash soil application', 'Test soil pH before liming'],
        prevention: ['Keep strict water drainage in heavy monsoon', 'Grow intercrops like banana or pepper for healthy soil'],
      },
      dryWilt: {
        diseaseLabel: 'Arecanut Leaf Drying / Sun Scorch',
        severity: 'Moderate',
        summary: 'Dry papery brown margins show heat stress, dry wind, or root-zone drought.',
        symptoms: ['Dried tan-brown edges', 'Outer leaflets drooping slightly'],
        organicTreatment: ['Give steady drip irrigation in root ring', 'Wrap exposed young stems with dry leaf sheath'],
        chemicalTreatment: ['No fungicide needed for sun scorch', 'Consult KVK if crown center bends'],
        prevention: ['Maintain thick mulch around base', 'Protect western-facing rows with shade trees'],
      },
    },
  },
  {
    id: 'banana',
    label: 'Banana',
    shortName: 'Banana',
    localNames: { kn: 'ಬಾಳೆ', hi: 'केला' },
    keywords: ['banana', 'plantain', 'bale', 'kela'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Green Banana Leaf',
        severity: 'None',
        summary: 'Great news! Your banana leaf looks bright, clean, and fresh green with strong parallel veins and no Sigatoka spots or drying edges.',
        symptoms: ['Vibrant healthy green leaf blade', 'Clear parallel veins with no black-brown streaks'],
        organicTreatment: ['No medicine or spray needed today', 'Keep soil lightly moist and mulched with dry banana leaves'],
        chemicalTreatment: ['Do NOT spray any chemical medicine right now', 'Save your money and check lower leaves once a week'],
        prevention: ['Clear excess rainwater drains so roots stay healthy', 'Remove extra side suckers so main plant grows big bunches'],
      },
      spotBlight: {
        diseaseLabel: 'Banana Sigatoka Leaf Spot',
        severity: 'High',
        summary: 'Dark brown-black oval spots or streaks with yellow halos are appearing on the banana leaf. This spreads quickly after rain.',
        symptoms: ['Brown-black streaks parallel to leaf veins', 'Yellow margin around brown spots'],
        organicTreatment: ['Cut off badly spotted lower leaves and carry them far from field', 'Spray Neem oil (5 ml per litre) or mild mineral oil spray in cool evening'],
        chemicalTreatment: ['Show shopkeeper: "Propiconazole" (1 ml/L) or "Mancozeb" (2 g/L)', 'Always verify exact dose with your local KVK officer'],
        prevention: ['Keep good spacing between banana plants so wind dries wet leaves', 'Clear standing water around root basin'],
      },
      rustOrange: {
        diseaseLabel: 'Banana Orange Freckle / Leaf Streak',
        severity: 'Moderate',
        summary: 'Orange-brown specks or dusty streaks are spreading on the banana leaf surface.',
        symptoms: ['Tiny raised orange-brown dots in rows', 'Slight yellowing around clustered patches'],
        organicTreatment: ['Prune heavily affected old bottom leaves', 'Add potash-rich wood ash or compost near basin'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Check with KVK officer before spraying'],
        prevention: ['Keep field clean of weeds and dead leaves', 'Apply balanced potash fertilizer for bunch size'],
      },
      yellowing: {
        diseaseLabel: 'Banana Leaf Yellowing (Food / Root Need)',
        severity: 'Moderate',
        summary: 'The banana leaf is turning bright yellow. Usually this is low nitrogen/potash, or early root stress if edges also droop.',
        symptoms: ['Bright pale yellow leaf blade', 'Older lower leaves yellowing first'],
        organicTreatment: ['Add rich cow dung compost + Jeevamrut around root ring', 'Check that water is not pooling around stem'],
        chemicalTreatment: ['Give split Urea + Potash (MOP) feed as per soil test', 'If inner leaves also collapse, ask KVK officer to check for wilt'],
        prevention: ['Use clean tissue-culture banana saplings', 'Rotate field after 2–3 crops'],
      },
      dryWilt: {
        diseaseLabel: 'Banana Leaf Edge Burn / Dryness',
        severity: 'Moderate',
        summary: 'Dry papery brown edges are visible along the banana leaf from hot wind, dry soil, or potash shortage.',
        symptoms: ['Scorched brown outer leaf margins', 'Slight tearing along wind-exposed edges'],
        organicTreatment: ['Water generously in the evening around drip ring', 'Spread dry leaves/straw mulch around trunk'],
        chemicalTreatment: ['No fungicide needed for dry wind burn', 'Ensure enough potash (MOP) feed during bunch growth'],
        prevention: ['Plant windbreak trees around exposed edges', 'Maintain steady soil moisture'],
      },
    },
  },
  {
    id: 'tomato',
    label: 'Tomato',
    shortName: 'Tomato',
    localNames: { kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर' },
    keywords: ['tomato', 'tamatar', 'tom'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Tomato Leaf',
        severity: 'None',
        summary: 'Your tomato leaf looks clean, deep green, and healthy with no blight rings, curling, or yellowing.',
        symptoms: ['Crisp even green leaflets', 'No dark concentric brown rings'],
        organicTreatment: ['No spray needed right now', 'Keep watering near roots, not on top of leaves'],
        chemicalTreatment: ['Do NOT spray chemical medicine today', 'Inspect bottom leaves every 5–7 days'],
        prevention: ['Stake plants up off the wet soil', 'Keep 60 cm space between plants for airflow'],
      },
      spotBlight: {
        diseaseLabel: 'Tomato Brown Leaf Spot (Early Blight)',
        severity: 'High',
        summary: 'Round dark brown spots with yellow rings are visible. This common rain sickness spreads quickly across tomato leaves.',
        symptoms: ['Round brown spots like rings on older leaves', 'Yellow color spreading around spots'],
        organicTreatment: ['Pick off spotted bottom leaves today and keep them far from the plot', 'Spray 1 spoon Neem oil in 1 litre water every 7 days in the evening'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" powder (about half spoon per litre water)', 'Always confirm dose with local KVK officer before spraying'],
        prevention: ['Water near roots using drip — NOT overhead on leaves', 'Rotate tomato with beans or maize next season'],
      },
      rustOrange: {
        diseaseLabel: 'Tomato Orange-Brown Spot / Blight',
        severity: 'Moderate',
        summary: 'Orange-brown specks and yellowing are spreading across tomato leaflets.',
        symptoms: ['Rusty orange-brown blotches', 'Leaves curling upward and drying'],
        organicTreatment: ['Trim badly affected lower leaves cleanly', 'Spray weak sulfur or Neem extract in cool evening'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" or "Chlorothalonil" (check KVK label)', 'Observe safe days before picking fruit'],
        prevention: ['Keep field clean of fallen rotting leaves', 'Avoid crowding tomato rows'],
      },
      yellowing: {
        diseaseLabel: 'Tomato Leaf Yellowing (Curl / Food Need)',
        severity: 'Moderate',
        summary: 'Yellow pale leaves can come from whiteflies (leaf curl), wet roots, or low nitrogen/magnesium.',
        symptoms: ['Yellowing between veins or curled young leaves', 'Check leaf underside for tiny white flies'],
        organicTreatment: ['Hang 8 yellow sticky cards per acre for whiteflies', 'Spray Neem oil (5 ml/L) under leaves every week'],
        chemicalTreatment: ['If curling spreads fast, ask KVK officer for safe sucking-pest control', 'Otherwise feed light balanced compost + NPK'],
        prevention: ['Use virus-tolerant tomato hybrids', 'Protect seedlings with insect net'],
      },
      dryWilt: {
        diseaseLabel: 'Tomato Leaf Tip Burn / Sun Scorch',
        severity: 'Moderate',
        summary: 'Dry crisp brown margins show heat stress, calcium/potash shortage, or underwatering.',
        symptoms: ['Brown crispy leaf edges', 'Mild drooping during hot afternoons'],
        organicTreatment: ['Give steady cool evening watering', 'Mulch beds with straw to prevent soil splash & heat'],
        chemicalTreatment: ['No fungicide needed for dry edge burn', 'Check roots if whole plant stays limp in morning'],
        prevention: ['Avoid erratic dry-then-flood watering', 'Keep steady drip moisture'],
      },
    },
  },
  {
    id: 'tur-dal',
    label: 'Tur Dal (Pigeon Pea)',
    shortName: 'Tur Dal',
    localNames: { kn: 'ತೊಗರಿ ಬೇಳೆ', hi: 'अरहर (तूर दाल)' },
    keywords: ['tur', 'toor', 'arhar', 'pigeon', 'dal', 'togari'],
    diseases: {
      healthy: {
        diseaseLabel: 'Healthy Tur Dal Leaf',
        severity: 'None',
        summary: 'Your tur dal leaf looks clean, soft green, and healthy with no mosaic patches or wilt.',
        symptoms: ['Even green three-leaflet leaves', 'No yellow mosaic or brown spots'],
        organicTreatment: ['No spray needed right now', 'Keep weeds cleared around rows'],
        chemicalTreatment: ['Do NOT spray chemicals today', 'Check weekly for pod borer eggs at flowering'],
        prevention: ['Use clean spacing between plants', 'Rotate with jowar, bajra, or cotton'],
      },
      spotBlight: {
        diseaseLabel: 'Tur Dal Brown Leaf Spot',
        severity: 'Moderate',
        summary: 'Dark brown circular spots are showing on the tur dal leaflets.',
        symptoms: ['Brown spots with yellow edges', 'Lower older leaves dropping early'],
        organicTreatment: ['Remove badly spotted bottom leaves', 'Spray Neem oil (5 ml per litre) in evening hours'],
        chemicalTreatment: ['Show shopkeeper: "Mancozeb" (2 g per litre water)', 'Verify dose with local KVK officer first'],
        prevention: ['Avoid water stagnation around stems', 'Use certified treated seed'],
      },
      rustOrange: {
        diseaseLabel: 'Tur Dal Orange Leaf Rust',
        severity: 'Moderate',
        summary: 'Dusty orange-brown dots are appearing on the pigeon pea leaves.',
        symptoms: ['Small rusty bumps underneath leaflets', 'Yellow spots on top surface'],
        organicTreatment: ['Spray weak sulfur water mix in cool morning', 'Keep plants open to sunlight and wind'],
        chemicalTreatment: ['Ask store for "Mancozeb" (2 g per litre) after checking with KVK', 'Spray only if spreading rapidly'],
        prevention: ['Destroy old infected plant residue after harvest', 'Avoid crowded sowing'],
      },
      yellowing: {
        diseaseLabel: 'Tur Dal Yellow Mosaic / Wilt Watch',
        severity: 'High',
        summary: 'Yellow pale patches are showing — watch closely for sterility mosaic or root wilt in warm weather.',
        symptoms: ['Bright yellow-green patchy leaves', 'Stunted shoots or poor flowering'],
        organicTreatment: ['Uproot severely mottled plants so bugs do not spread it', 'Mix Trichoderma + compost into soil around healthy rows'],
        chemicalTreatment: ['Ask KVK officer about safe mite/whitefly spray if patches spread quickly', 'Avoid excess flood watering'],
        prevention: ['Grow wilt-resistant tur dal varieties (like BSMR-736)', 'Intercrop with jowar or maize'],
      },
      dryWilt: {
        diseaseLabel: 'Tur Dal Leaf Drying / Wilt Stress',
        severity: 'High',
        summary: 'Brown dried margins or drooping leaflets suggest dry heat stress or early root wilt.',
        symptoms: ['Dry curling brown leaflets', 'Sudden drying on one side of branch'],
        organicTreatment: ['Give light evening watering if soil is dry', 'Spread dry stalks between rows to keep roots cool'],
        chemicalTreatment: ['Split stem base to check for dark brown streak; if present, consult KVK for Trichoderma drench', 'No harsh sprays'],
        prevention: ['Keep field drains open during heavy rain', 'Do 2-year rotation away from pulses'],
      },
    },
  },
];

export function findCropEntry(cropName: string): LeafCropDatasetEntry {
  const clean = cropName.toLowerCase();
  const byExact = LEAF_CROP_DATASET.find(
    (c) =>
      c.id === clean ||
      c.label.toLowerCase() === clean ||
      c.shortName.toLowerCase() === clean
  );
  if (byExact) return byExact;
  const byKeyword = LEAF_CROP_DATASET.find((c) =>
    c.keywords.some((kw) => clean.includes(kw))
  );
  return byKeyword ?? LEAF_CROP_DATASET[0];
}

export const GENERIC_DISEASE_ENTRIES: Record<LeafDiseaseKind, DiseaseEntry> = {
  healthy: {
    diseaseLabel: 'Healthy Green Leaf',
    severity: 'None',
    summary: 'This leaf looks bright green and healthy with very few spots or yellow patches. Pick your exact crop below to see crop-specific care tips.',
    symptoms: ['Even healthy green leaf surface', 'No major brown spots or orange dust'],
    organicTreatment: ['No spray needed right now', 'Keep checking lower leaves once a week'],
    chemicalTreatment: ['Do NOT spray chemical medicine on a healthy leaf', 'Confirm your crop below for exact care advice'],
    prevention: ['Keep field edges clear of weeds', 'Water near roots instead of soaking leaves'],
  },
  spotBlight: {
    diseaseLabel: 'Brown Leaf Spots / Blight Signs',
    severity: 'High',
    summary: 'Dark brown spots or patchy blotches were detected on this leaf. Pick your exact crop below to get the right medicine name and steps.',
    symptoms: ['Dark brown patches scattered on the leaf', 'Possible yellow halo around spots'],
    organicTreatment: ['Pick off badly spotted bottom leaves today and keep them away from the field', 'Spray mild Neem oil (5 ml per litre water) in cool evening hours'],
    chemicalTreatment: ['Pick your exact crop below first for the right medicine name', 'Always check with your local KVK farm officer before spraying'],
    prevention: ['Avoid overhead watering on wet leaves', 'Keep spacing between plants for airflow'],
  },
  rustOrange: {
    diseaseLabel: 'Orange-Brown Rust / Dust Spots',
    severity: 'High',
    summary: 'Orange-brown rusty color patches are visible on this leaf (common in Coffee, Wheat, Groundnut, and Maize). Pick your exact crop below to confirm treatment.',
    symptoms: ['Orange-brown specks or powdery patches', 'Yellowing spreading near orange spots'],
    organicTreatment: ['Remove heavily affected older leaves carefully', 'Check leaf underside for orange powder'],
    chemicalTreatment: ['Select your crop below for the exact spray recommendation', 'Always verify dosage with your nearest KVK officer'],
    prevention: ['Keep leaves dry and airy', 'Clean up fallen infected leaves'],
  },
  yellowing: {
    diseaseLabel: 'Leaf Yellowing Detected',
    severity: 'Moderate',
    summary: 'A noticeable part of this leaf has turned pale yellow. Pick your exact crop below to see whether it needs plant food, shade, or pest checks.',
    symptoms: ['Pale yellow color across leaf surface', 'Reduced rich green color'],
    organicTreatment: ['Check leaf undersides for tiny bugs or whiteflies', 'Feed well-rotted compost near the roots'],
    chemicalTreatment: ['Select your crop below before applying any medicine', 'Ask your local KVK officer or test soil if yellowing spreads'],
    prevention: ['Keep soil drainage open during rain', 'Use balanced compost and split fertilizer'],
  },
  dryWilt: {
    diseaseLabel: 'Dry Brown Edges / Leaf Scorch',
    severity: 'Moderate',
    summary: 'Dry tan-brown areas are visible on this leaf from heat, dry soil, or wind stress. Pick your exact crop below for tailored advice.',
    symptoms: ['Crisp pale brown margins or tips', 'Possible dryness along leaf edges'],
    organicTreatment: ['Water gently in the cool evening', 'Add dry straw mulch around roots to hold moisture'],
    chemicalTreatment: ['No pesticide needed for heat dryness', 'Select your crop below for specific care advice'],
    prevention: ['Keep steady moisture during hot spells', 'Mulch soil around base'],
  },
};

const EXTRA_TYPO_ALIASES: Array<{ id: LeafCropId; aliases: string[] }> = [
  { id: 'coffee', aliases: ['cofee', 'coffe', 'coffy', 'caffee', 'kafi', 'kapi', 'arabica', 'robusta'] },
  { id: 'tomato', aliases: ['tamato', 'tomoto', 'tomatos', 'tamatar', 'tomat'] },
  { id: 'banana', aliases: ['bannana', 'bananna', 'bnana', 'bale', 'baale', 'kela', 'plantain'] },
  { id: 'rice', aliases: ['padi', 'paddy', 'bhatta', 'dhan', 'ric'] },
  { id: 'ragi', aliases: ['raagi', 'raggi', 'finger'] },
  { id: 'coconut', aliases: ['cocon', 'coco', 'thengu', 'nariyal', 'tengu'] },
  { id: 'maize', aliases: ['maiz', 'maka', 'makka', 'corn'] },
  { id: 'wheat', aliases: ['whet', 'gehun', 'gehu', 'godhi'] },
  { id: 'jowar', aliases: ['jowr', 'jawar', 'jola', 'sorghum'] },
  { id: 'bajra', aliases: ['bajr', 'sajje', 'pearl'] },
  { id: 'sugarcane', aliases: ['sugar', 'ganna', 'kabbu', 'cane'] },
  { id: 'cotton', aliases: ['coton', 'cottn', 'kapas', 'kapus', 'hatti'] },
  { id: 'groundnut', aliases: ['peanut', 'pean', 'kadale', 'moongfali', 'moongphali', 'mungfali', 'ground'] },
  { id: 'arecanut', aliases: ['areca', 'betel', 'adike', 'supari'] },
  { id: 'tur-dal', aliases: ['toor', 'arhar', 'pigeon', 'togari', 'turdal', 'tur-dal', 'tur_dal', 'tur '] },
];

export function detectCropFromFilename(filename: string): LeafCropId | null {
  const lower = filename.toLowerCase();
  for (const crop of LEAF_CROP_DATASET) {
    if (crop.keywords.some((kw) => lower.includes(kw))) {
      return crop.id;
    }
  }
  for (const entry of EXTRA_TYPO_ALIASES) {
    if (entry.aliases.some((alias) => lower.includes(alias))) {
      return entry.id;
    }
  }
  return null;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : delta / max;
  const v = max;
  return [h, s, v];
}

export interface LocalAnalysisOutput extends LeafScanResult {
  notALeaf?: boolean;
  needsCropConfirm?: boolean;
  detectedKind?: LeafDiseaseKind;
}

/**
 * Fast, real client-side Canvas HSV + spatial patchiness analyzer.
 * Automatically ignores plain white/light-gray studio backgrounds so photos like
 * isolated Banana/Coffee/Tomato/Paddy leaves are scored strictly on actual leaf pixels!
 * Pass `cropId = null` when the crop is not yet confirmed so it NEVER lies and says "Tomato".
 */
export async function analyzeLeafLocally(
  imageDataUrl: string,
  cropId: LeafCropId | null,
  language: Language = 'en'
): Promise<LocalAnalysisOutput> {
  const cropEntry = cropId ? findCropEntry(cropId) : null;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 144;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize image analyzer.'));
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);

      let foregroundCount = 0;
      let plantToneCount = 0;
      let greenCount = 0;
      let yellowCount = 0;
      let brownCount = 0;
      let orangeCount = 0;
      let dryTanCount = 0;

      // Track 8x8 spatial grid disease fraction to measure "spottiness" / patchiness
      const gridDim = 8;
      const cellSize = size / gridDim;
      const gridTotal = new Array<number>(gridDim * gridDim).fill(0);
      const gridSick = new Array<number>(gridDim * gridDim).fill(0);

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          if (a < 180) continue; // transparent background

          const [h, s, v] = rgbToHsv(r, g, b);

          // Skip pure white / very light neutral studio background (common in leaf photos)
          if (v > 0.87 && s < 0.14) continue;
          // Skip deep pure black border pixels
          if (v < 0.08 && s < 0.25) continue;

          foregroundCount++;

          const gx = Math.min(gridDim - 1, Math.floor(x / cellSize));
          const gy = Math.min(gridDim - 1, Math.floor(y / cellSize));
          const gIdx = gy * gridDim + gx;

          // Healthy green chlorophyll range
          const isGreen = h >= 68 && h <= 165 && s >= 0.16 && v >= 0.14;
          // Yellow / chlorosis range (carefully excluding lime-yellow sunlit leaf veins)
          const isYellow = h >= 41 && h < 68 && s >= 0.34 && v >= 0.42;
          // Bright orange / rust pustule range
          const isOrangeRust = h >= 14 && h < 41 && s >= 0.42 && v >= 0.36;
          // Dark brown / lesion spot range
          const isBrownSpot = h >= 5 && h < 45 && s >= 0.18 && v >= 0.12 && v < 0.56;
          // Pale dry tan / scorched edge range
          const isDryTan = h >= 22 && h <= 55 && s >= 0.14 && s < 0.42 && v >= 0.56 && v <= 0.86;

          if (isGreen || isYellow || isOrangeRust || isBrownSpot || isDryTan) {
            plantToneCount++;
            gridTotal[gIdx]++;
          }

          if (isGreen) {
            greenCount++;
          } else if (isOrangeRust) {
            orangeCount++;
            gridSick[gIdx]++;
          } else if (isBrownSpot) {
            brownCount++;
            gridSick[gIdx]++;
          } else if (isYellow) {
            yellowCount++;
            gridSick[gIdx]++;
          } else if (isDryTan) {
            dryTanCount++;
            gridSick[gIdx]++;
          }
        }
      }

      const denom = Math.max(1, plantToneCount);
      const plantCoverage = plantToneCount / Math.max(1, foregroundCount);

      const unknownLabel =
        language === 'kn'
          ? 'ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ'
          : language === 'hi'
          ? 'अपनी फसल चुनें'
          : 'Select Your Crop Below';

      // Guardrail: reject obviously non-plant photos (selfies, cars, walls, dark rooms)
      if (plantToneCount < 140 || plantCoverage < 0.22) {
        resolve({
          diseaseLabel:
            language === 'kn'
              ? 'ಇದು ಎಲೆಯ ಫೋಟೋ ಎಂದು ಕಾಣುತ್ತಿಲ್ಲ'
              : language === 'hi'
              ? 'यह पत्ती की फोटो नहीं लग रही'
              : 'Not a Clear Leaf Photo',
          confidence: 68,
          severity: 'None',
          isHealthy: true,
          notALeaf: true,
          needsCropConfirm: !cropEntry,
          cropDetected: cropEntry ? cropEntry.label : unknownLabel,
          summary:
            language === 'kn'
              ? 'ದಯವಿಟ್ಟು ಎಲೆಯ ಹತ್ತಿರದ, ಬೆಳಕಿರುವ ಫೋಟೋ ತೆಗೆದು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
              : language === 'hi'
              ? 'कृपया पत्ती की साफ और पास से फोटो लेकर अपलोड करें।'
              : 'Please upload a bright, close-up photo showing a single leaf clearly in the frame.',
          symptoms: ['Very few green, yellow, or leaf-brown tones found in photo'],
          organicTreatment: ['Take photo in daylight against a plain background or sky'],
          chemicalTreatment: ['Do NOT spray anything until you scan a clear leaf photo'],
          prevention: ['Hold phone about 15–20 cm from one leaf so veins and spots show clearly'],
          imageUrl: imageDataUrl,
          source: 'local-dataset',
          pixelStats: { greenPct: 0, yellowPct: 0, brownPct: 0, orangePct: 0, patchiness: 0 },
        });
        return;
      }

      const greenPct = Math.round((greenCount / denom) * 100);
      const yellowPct = Math.round((yellowCount / denom) * 100);
      const brownPct = Math.round((brownCount / denom) * 100);
      const orangePct = Math.round((orangeCount / denom) * 100);
      const dryTanPct = Math.round((dryTanCount / denom) * 100);

      // Compute spatial patchiness across active grid cells (spots create uneven clusters)
      const activeRatios: number[] = [];
      for (let i = 0; i < gridTotal.length; i++) {
        if (gridTotal[i] >= 18) {
          activeRatios.push(gridSick[i] / gridTotal[i]);
        }
      }
      const meanRatio =
        activeRatios.length > 0
          ? activeRatios.reduce((a, b) => a + b, 0) / activeRatios.length
          : 0;
      const variance =
        activeRatios.length > 0
          ? activeRatios.reduce((sum, r) => sum + (r - meanRatio) ** 2, 0) / activeRatios.length
          : 0;
      const patchiness = Math.min(100, Math.round(Math.sqrt(variance) * 180));

      // Decide the matching pathology class from our 15-crop dataset
      let chosenKind: LeafDiseaseKind = 'healthy';
      let confidence = 90;

      if (orangePct >= 6 && orangePct >= brownPct * 0.5) {
        chosenKind = 'rustOrange';
        confidence = Math.min(96, 82 + Math.round(orangePct * 0.7));
      } else if (brownPct >= 10 || (brownPct >= 5 && patchiness >= 26)) {
        chosenKind = 'spotBlight';
        confidence = Math.min(95, 81 + Math.round(brownPct * 0.45 + patchiness * 0.12));
      } else if (yellowPct >= 16 && yellowPct >= brownPct * 1.15) {
        chosenKind = 'yellowing';
        confidence = Math.min(94, 80 + Math.round(yellowPct * 0.35));
      } else if (dryTanPct >= 16 && greenPct < 74) {
        chosenKind = 'dryWilt';
        confidence = Math.min(92, 78 + Math.round(dryTanPct * 0.38));
      } else if (greenPct >= 66) {
        chosenKind = 'healthy';
        confidence = Math.min(97, 84 + Math.round((greenPct - 66) * 0.38));
      } else if (brownPct >= 6) {
        chosenKind = 'spotBlight';
        confidence = 82;
      } else if (yellowPct >= 10) {
        chosenKind = 'yellowing';
        confidence = 81;
      } else {
        chosenKind = 'healthy';
        confidence = 84;
      }

      const entry = cropEntry ? cropEntry.diseases[chosenKind] : GENERIC_DISEASE_ENTRIES[chosenKind];
      const cropLabelDisplay = cropEntry
        ? language === 'kn'
          ? `${cropEntry.localNames.kn} (${cropEntry.shortName})`
          : language === 'hi'
          ? `${cropEntry.localNames.hi} (${cropEntry.shortName})`
          : cropEntry.label
        : unknownLabel;

      resolve({
        diseaseLabel: entry.diseaseLabel,
        confidence,
        severity: entry.severity,
        isHealthy: chosenKind === 'healthy',
        needsCropConfirm: !cropEntry,
        detectedKind: chosenKind,
        cropDetected: cropLabelDisplay,
        summary: entry.summary,
        symptoms: entry.symptoms,
        organicTreatment: entry.organicTreatment,
        chemicalTreatment: entry.chemicalTreatment,
        prevention: entry.prevention,
        imageUrl: imageDataUrl,
        source: 'local-dataset',
        pixelStats: {
          greenPct,
          yellowPct,
          brownPct,
          orangePct,
          patchiness,
        },
      });
    };

    img.onerror = () => reject(new Error('Could not read the uploaded photo. Please try a JPG or PNG image.'));
    img.src = imageDataUrl;
  });
}

