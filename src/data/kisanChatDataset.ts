import type {
  ClusterProfile,
  CropType,
  FarmInputs,
  Language,
  LeafScanResult,
  YieldPrediction,
} from '../types/agri';
import { CROP_SPECS, formatCropLabel } from './agriData';
import { findCropEntry } from './leafDiseaseDataset';
import { formatINR, MANDI_RATES } from './marketplaceData';

interface CropTipPack {
  naturalFertilizer: string;
  wateringTip: string;
  spacingOrCare: string;
}

/**
 * Tailored practical tips for all 15 main crops.
 */
const CROP_CARE_PACK: Record<CropType, CropTipPack> = {
  Rice: {
    naturalFertilizer: 'Azolla + well-rotted cow dung compost (4–5 tons/acre) and Jeevamrut poured with irrigation water.',
    wateringTip: 'Keep shallow 2–3 cm water (avoid deep flooding) and let top soil get slightly dry every 4–5 days.',
    spacingOrCare: 'Keep 20×15 cm spacing so air dries wet leaves and stops Rice Blast.',
  },
  Ragi: {
    naturalFertilizer: 'Farmyard manure (3–4 tons/acre) before sowing + Neem cake & liquid Panchagavya spray after 25 days.',
    wateringTip: 'Ragi is hardy — light evening watering at flowering and earhead filling gives the best grains.',
    spacingOrCare: 'Keep clean row spacing for sunlight and pull weeds once around 25 days.',
  },
  Coconut: {
    naturalFertilizer: '25–40 kg compost + 2 kg Neem cake + dried coconut husks/leaves mulched inside the trunk basin.',
    wateringTip: 'Drip irrigate 40–60 litres per palm in summer (evening/morning), keep basin drained during heavy rain.',
    spacingOrCare: 'Avoid standing water near trunk base; apply wood ash for strong nuts.',
  },
  Maize: {
    naturalFertilizer: 'Well-rotted cow dung + vermicompost along rows, plus Jeevamrut when plants reach knee height.',
    wateringTip: 'Give regular evening watering especially during tasseling and cob-filling stages.',
    spacingOrCare: 'Check inside the central leaf whorl weekly for fall armyworm caterpillars.',
  },
  Wheat: {
    naturalFertilizer: 'FYM / compost before sowing + split vermicompost or Jeeva-amrut in the first irrigation channel.',
    wateringTip: 'Water at crown-root stage (~21 days), flowering, and milk-grain fill; skip watering on windy days.',
    spacingOrCare: 'Avoid excess urea which makes leaves soft and invites orange rust.',
  },
  Jowar: {
    naturalFertilizer: 'Farmyard compost (2–3 tons/acre) + green manure or Rhizobium/Azospirillum seed treatment.',
    wateringTip: 'Drought-friendly crop — give 2–3 life-saving evening irrigations at flowering and grain fill if dry.',
    spacingOrCare: 'Light inter-row hoeing keeps dew locked inside the soil.',
  },
  Bajra: {
    naturalFertilizer: '2–3 tons cow dung compost per acre + goat/sheep manure where available.',
    wateringTip: 'Needs very little water — avoid waterlogging; light evening watering helps during earhead emergence.',
    spacingOrCare: 'Remove twisted yellow downy-mildew plants early so nearby healthy plants stay safe.',
  },
  Sugarcane: {
    naturalFertilizer: 'Pressmud + farmyard compost + green manure (sunnhemp) ploughed in between rows.',
    wateringTip: 'Furrow or drip water in the evening every 7–10 days in summer; mulch with dry cane trash to save 30% water.',
    spacingOrCare: 'Keep drainage trenches open during monsoon to prevent red rot.',
  },
  Cotton: {
    naturalFertilizer: 'Neem cake (150 kg/acre) + well-rotted compost + foliar Panchagavya during square/boll stage.',
    wateringTip: 'Avoid flooding; use evening drip irrigation during flowering and boll opening.',
    spacingOrCare: 'Hang 8 yellow sticky cards per acre for whiteflies and jassids.',
  },
  Groundnut: {
    naturalFertilizer: 'Compost + Gypsum (200 kg/acre at flowering) + Rhizobium biofertilizer — no heavy urea needed.',
    wateringTip: 'Keep light moisture during pegging and pod fill; stop excess water before harvest.',
    spacingOrCare: 'Wood ash and calcium help pods fill tight and heavy.',
  },
  Coffee: {
    naturalFertilizer: 'Well-rotted farm compost + coffee cherry pulp compost + Neem cake around the drip line.',
    wateringTip: 'Blossom shower/sprinkler watering carefully in March–April; keep rich leaf-litter mulch to hold moisture.',
    spacingOrCare: 'Maintain balanced shade trees and prune crowded twigs to prevent orange rust.',
  },
  Arecanut: {
    naturalFertilizer: '12–15 kg organic compost + 2 kg Neem cake + green leaf mulch packed in the root ring.',
    wateringTip: 'Consistent drip watering in summer; keep deep monsoon drains clean to stop root rot and yellowing.',
    spacingOrCare: 'Spray 1% Bordeaux mixture before heavy monsoon where fruit rot occurs.',
  },
  Banana: {
    naturalFertilizer: 'Cow dung compost + Neem cake + wood ash (potash) around the plant basin every 2 months.',
    wateringTip: 'Water regularly around the drip ring (evening is best) — never let water stand against the stem.',
    spacingOrCare: 'Remove extra side suckers and cut badly spotted bottom leaves to stop Sigatoka.',
  },
  Tomato: {
    naturalFertilizer: 'Vermicompost + Neem cake + diluted buttermilk/Panchagavya spray every 10–14 days.',
    wateringTip: 'Always use drip or root-level watering — never splash water on top of leaves.',
    spacingOrCare: 'Stake plants off the wet soil and keep 60 cm gap for good airflow.',
  },
  'Tur Dal': {
    naturalFertilizer: 'Compost + Rhizobium/PSB biofertilizer seed treatment (Tur Dal makes its own nitrogen!).',
    wateringTip: 'Hardy pulse crop — light evening watering at flowering and pod filling improves yield.',
    spacingOrCare: 'Keep drains open in rain and watch buds for pod borer eggs.',
  },
};

export interface OfflineChatContext {
  inputs: FarmInputs;
  prediction: YieldPrediction;
  cluster: ClusterProfile;
  leafResult: LeafScanResult | null;
  language: Language;
}

export interface OfflineChatMatch {
  reply: string;
  confident: boolean;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[?!.,;:()]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildFertilizerAnswer(ctx: OfflineChatContext): string {
  const { inputs, language } = ctx;
  const spec = CROP_SPECS[inputs.crop];
  const cropLabel = formatCropLabel(inputs.crop, language);
  const pack = CROP_CARE_PACK[inputs.crop];
  const lowN = inputs.nitrogen < spec.optN * 0.8;
  const highN = inputs.nitrogen > spec.optN * 1.25;
  const lowK = inputs.potassium < spec.optK * 0.78;
  const acidic = inputs.ph < spec.optPh[0];
  const alkaline = inputs.ph > spec.optPh[1];

  if (language === 'kn') {
    const extra = lowN
      ? `ನಿಮ್ಮ ಮಣ್ಣಿನಲ್ಲಿ ನೈಟ್ರೋಜನ್ ಕಡಿಮೆಯಿದೆ (${inputs.nitrogen} kg/ha) — ಎರಡು ಕಂತುಗಳಲ್ಲಿ ಕಾಂಪೋಸ್ಟ್/ಜೀವಾಮೃತ ನೀಡಿ.`
      : highN
      ? `ನೈಟ್ರೋಜನ್ ಈಗಾಗಲೇ ಹೆಚ್ಚಿದೆ (${inputs.nitrogen} kg/ha) — ಈಗ ಹೆಚ್ಚಿನ ಯೂರಿಯಾ ಹಾಕಬೇಡಿ.`
      : `ನಿಮ್ಮ NPK ಮಟ್ಟ ಸಮತೋಲಿತವಾಗಿದೆ (N=${inputs.nitrogen}, P=${inputs.phosphorus}, K=${inputs.potassium}).`;
    const phLine = acidic
      ? `ಮಣ್ಣು ಹುಳಿಯಾಗಿದೆ (pH ${inputs.ph}) — KVK ಸಲಹೆಯಂತೆ ಕೃಷಿ ಸುಣ್ಣ ಸೇರಿಸಿ.`
      : alkaline
      ? `ಮಣ್ಣು ಕ್ಷಾರೀಯವಾಗಿದೆ (pH ${inputs.ph}) — ಕಾಂಪೋಸ್ಟ್ ಮತ್ತು ಜಿಪ್ಸಂ ಬಳಸಿ.`
      : `ಮಣ್ಣಿನ pH (${inputs.ph}) ಉತ್ತಮವಾಗಿದೆ.`;
    return [
      `**${cropLabel} ಗಾಗಿ ಕಡಿಮೆ ವೆಚ್ಚದ ನೈಸರ್ಗಿಕ ಗೊಬ್ಬರ:**`,
      `- **ಮುಖ್ಯ ಉಪಾಯ:** ${pack.naturalFertilizer}`,
      `- **ಜೀವಾಮೃತ (ಮನೆಯಲ್ಲೇ ಮಾಡಿ):** 10 ಕೆಜಿ ಹಸುವಿನ ಸಗಣಿ + 10 ಲೀ ಗೋಮೂತ್ರ + 2 ಕೆಜಿ ಬೆಲ್ಲ + 2 ಕೆಜಿ ಬೇಳೆ ಹಿಟ್ಟು 200 ಲೀ ನೀರಿನಲ್ಲಿ 3 ದಿನ ನೆನೆಸಿ ನೀರಾವರಿಯೊಂದಿಗೆ ಕೊಡಿ.`,
      `- **ನಿಮ್ಮ ಹೊಲದ ಸ್ಥಿತಿ:** ${extra} ${phLine}`,
      `- **ಸಲಹೆ:** ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ ಬದಲಾವಣೆಗೆ ಮೊದಲು KVK ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.`,
    ].join('\n');
  }

  if (language === 'hi') {
    const extra = lowN
      ? `आपकी मिट्टी में नाइट्रोजन कम है (${inputs.nitrogen} kg/ha) — दो बार में कम्पोस्ट या जीवामृत दें।`
      : highN
      ? `नाइट्रोजन पहले से ज़्यादा है (${inputs.nitrogen} kg/ha) — अभी अतिरिक्त यूरिया न डालें।`
      : `आपका NPK संतुलित है (N=${inputs.nitrogen}, P=${inputs.phosphorus}, K=${inputs.potassium})।`;
    const phLine = acidic
      ? `मिट्टी खट्टी है (pH ${inputs.ph}) — KVK से पूछकर कृषि चूना मिलाएँ।`
      : alkaline
      ? `मिट्टी खारी है (pH ${inputs.ph}) — गोबर खाद व जिप्सम मदद करेंगे।`
      : `मिट्टी का pH (${inputs.ph}) बिल्कुल सही है।`;
    return [
      `**${cropLabel} के लिए सस्ता देसी / जैविक उर्वरक:**`,
      `- **सबसे अच्छा उपाय:** ${pack.naturalFertilizer}`,
      `- **जीवामृत (घर पर बनाएँ):** 10 kg गोबर + 10 L गौमूत्र + 2 kg गुड़ + 2 kg बेसन को 200 L पानी में 3 दिन रखकर सिंचाई के साथ दें।`,
      `- **आपके खेत की स्थिति:** ${extra} ${phLine}`,
      `- **ध्यान दें:** रासायनिक खाद की मात्रा तय करने से पहले अपने स्थानीय KVK अधिकारी से सलाह लें।`,
    ].join('\n');
  }

  const soilNote = lowN
    ? `Your soil food (N=${inputs.nitrogen}) is a little **low** — add compost/Jeevamrut in 2 small splits.`
    : highN
    ? `Your nitrogen (N=${inputs.nitrogen}) is already **high** — skip extra urea to avoid soft leafy growth and pests.`
    : lowK
    ? `Potassium (K=${inputs.potassium}) is slightly **low** — mix wood ash or banana-peel/compost mulch near roots.`
    : `Your soil NPK (${inputs.nitrogen}/${inputs.phosphorus}/${inputs.potassium}) looks well balanced for **${cropLabel}**.`;

  const phNote = acidic
    ? `Soil pH is sour (**${inputs.ph}**) — add well-rotted compost and ask KVK about agricultural lime.`
    : alkaline
    ? `Soil pH is salty/alkaline (**${inputs.ph}**) — organic compost + gypsum help loosen and balance it.`
    : `Soil pH (**${inputs.ph}**) is in the healthy range.`;

  return [
    `**Low-cost natural fertilizers for ${cropLabel}:**`,
    `- **Best for your crop:** ${pack.naturalFertilizer}`,
    `- **Homemade Jeevamrut (very cheap):** Mix 10 kg cow dung + 10 L cow urine + 2 kg jaggery + 2 kg gram flour in 200 L water; stir twice daily for 3 days and pour into irrigation water.`,
    `- **Based on your field:** ${soilNote} ${phNote}`,
    `- **Tip:** Always confirm extra fertilizer or chemical sprays with your local KVK farm officer.`,
  ].join('\n');
}

function buildWateringAnswer(ctx: OfflineChatContext): string {
  const { inputs, language } = ctx;
  const spec = CROP_SPECS[inputs.crop];
  const cropLabel = formatCropLabel(inputs.crop, language);
  const pack = CROP_CARE_PACK[inputs.crop];
  const isHot = inputs.temperature > 31;
  const isWet = inputs.rainfall > spec.optRainfall[1] || inputs.humidity > 85;
  const isDry = inputs.rainfall < spec.optRainfall[0];

  if (language === 'kn') {
    const nowAdvice = isWet
      ? `ಗಾಳಿಯ ತೇವಾಂಶ (${inputs.humidity}%) / ಮಳೆ (${inputs.rainfall} mm) ಹೆಚ್ಚಿದೆ — ಇಂದು ನೀರು ಹಾಯಿಸಬೇಡಿ, ಬಸಿ ಕಾಲುವೆ ಸ್ವಚ್ಛವಾಗಿಡಿ.`
      : isHot || isDry
      ? `ಬಿಸಿಲು (${inputs.temperature}°C) / ಒಣ ವಾತಾವರಣ — **ಸಂಜೆ 5 ರಿಂದ 7 ಗಂಟೆಯ ಒಳಗೆ** ನೀರು ಹಾಯಿಸಿ ಮತ್ತು ಒಣಹುಲ್ಲು ಹರಡಿ.`
      : `ತಾಪಮಾನ (${inputs.temperature}°C) ಹಿತವಾಗಿದೆ — **ಬೆಳಿಗ್ಗೆ 6–8** ಅಥವಾ **ಸಂಜೆ 5–6** ಗಂಟೆಗೆ ಲಘು ನೀರು ಹಾಯಿಸಿ.`;
    return [
      `**${cropLabel} ಗೆ ನೀರು ಹಾಯಿಸಲು ಉತ್ತಮ ಸಮಯ (${inputs.region}):**`,
      `- **ಇಂದಿನ ಸಲಹೆ:** ${nowAdvice}`,
      `- **ಬೆಳೆ ಪ್ರಕಾರ:** ${pack.wateringTip}`,
      `- **ಮುಖ್ಯ ನಿಯಮ:** ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಚಿಮುಕಿಸದೆ ನೇರವಾಗಿ ಬೇರುಗಳ ಬಳಿ ನೀರು ಹಾಯಿಸಿ — ರೋಗ ಕಡಿಮೆಯಾಗುತ್ತದೆ.`,
    ].join('\n');
  }

  if (language === 'hi') {
    const nowAdvice = isWet
      ? `नमी (${inputs.humidity}%) / बारिश (${inputs.rainfall} mm) ज़्यादा है — आज अतिरिक्त पानी न दें, जल-निकासी नालियाँ खुली रखें।`
      : isHot || isDry
      ? `गर्मी (${inputs.temperature}°C) / सूखा मौसम — **शाम 5 से 7 बजे के बीच** पानी दें और ज़मीन पर सूखी घास/पुआल बिछाएँ।`
      : `मौसम (${inputs.temperature}°C) सही है — **सुबह 6–8 बजे** या **शाम 5–6 बजे** हल्की सिंचाई करें।`;
    return [
      `**${cropLabel} में पानी देने का सबसे सही समय (${inputs.region}):**`,
      `- **आज की सलाह:** ${nowAdvice}`,
      `- **फसल के हिसाब से:** ${pack.wateringTip}`,
      `- **ज़रूरी नियम:** पत्तियों पर ऊपर से पानी न डालें — पानी जड़ों में देने से फफूंद रोग नहीं लगता।`,
    ].join('\n');
  }

  const todayNote = isWet
    ? `Air moisture (**${inputs.humidity}%**) or rain (**${inputs.rainfall} mm**) is **high** — skip extra watering today and clear side drains so roots do not rot.`
    : isHot || isDry
    ? `Weather is warm (**${inputs.temperature}°C**) or dry — water **after 5:00 PM in the evening** so sun does not dry the soil quickly, and cover soil with dry straw mulch.`
    : `Temperature is mild (**${inputs.temperature}°C**) — **early morning (6–8 AM)** or **evening (5–6 PM)** is best.`;

  return [
    `**Best time to water ${cropLabel} in ${inputs.region}:**`,
    `- **Today's timing:** ${todayNote}`,
    `- **For ${inputs.crop}:** ${pack.wateringTip}`,
    `- **Simple rule:** Always water near the **roots**, not on top of the leaves, and avoid midday sun watering.`,
  ].join('\n');
}

function buildLeafSpotsAnswer(ctx: OfflineChatContext): string {
  const { inputs, leafResult, language } = ctx;
  const cropLabel = formatCropLabel(inputs.crop, language);
  const cropDataset = findCropEntry(inputs.crop);
  const spotGuide = cropDataset.diseases.spotBlight;
  const pack = CROP_CARE_PACK[inputs.crop];

  const latestScanNote =
    leafResult && !leafResult.isHealthy
      ? `${leafResult.diseaseLabel} (${leafResult.severity} severity)`
      : null;

  if (language === 'kn') {
    return [
      `**${cropLabel} ಎಲೆ ಕಲೆ / ರೋಗ ತಡೆಯುವುದು ಹೇಗೆ:**`,
      latestScanNote ? `- **ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಎಲೆ ಸ್ಕ್ಯಾನ್:** ${latestScanNote}` : `- **ಸಾಮಾನ್ಯ ಲಕ್ಷಣ:** ${spotGuide.diseaseLabel} — ಮಳೆ/ತೇವ ಹವಾಮಾನದಲ್ಲಿ ಬೇಗ ಹರಡುತ್ತದೆ.`,
      `- **ಇಂದೇ ಮಾಡಿ:** ಕಲೆ ಇರುವ ಕೆಳಭಾಗದ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ಹೊಲದಿಂದ ದೂರ ಇಡಿ.`,
      `- **ಮನೆಯ ಉಪಾಯ:** 1 ಲೀಟರ್ ನೀರಿಗೆ 5 ml (1 ಚಮಚ) ಬೇವಿನ ಎಣ್ಣೆ ಬೆರೆಸಿ ಸಂಜೆ ವೇಳೆ ಪ್ರತಿ 7 ದಿನಕ್ಕೆ ಸಿಂಪಡಿಸಿ.`,
      `- **ಅಂಗಡಿಯಲ್ಲಿ ಕೇಳುವ ಔಷಧಿ:** ${spotGuide.chemicalTreatment[0]}`,
      `- **ಮುಂದೆ ತಡೆಯಲು:** ${pack.spacingOrCare}`,
    ].join('\n');
  }

  if (language === 'hi') {
    return [
      `**${cropLabel} में पत्ती के धब्बे / रोग कैसे रोकें:**`,
      latestScanNote ? `- **आपकी ताज़ा पत्ती जाँच:** ${latestScanNote}` : `- **सामान्य रोग:** ${spotGuide.diseaseLabel} — नमी और बारिश में तेज़ी से फैलता है।`,
      `- **आज ही करें:** दाग वाली निचली पत्तियाँ तोड़कर खेत से दूर फेंक दें।`,
      `- **देसी उपाय:** 1 लीटर पानी में 5 ml (1 चम्मच) नीम तेल मिलाकर शाम को हर 7 दिन पर छिड़कें।`,
      `- **दुकान से दवा:** ${spotGuide.chemicalTreatment[0]}`,
      `- **बचाव:** ${pack.spacingOrCare}`,
    ].join('\n');
  }

  return [
    `**How to stop leaf spots in ${cropLabel}:**`,
    latestScanNote
      ? `- **Your latest leaf scan:** ${latestScanNote} — start early treatment today.`
      : `- **Watch out for:** **${spotGuide.diseaseLabel}** (spreads fastest when humidity is above 75%; yours is **${inputs.humidity}%**).`,
    `- **Do this first:** ${spotGuide.organicTreatment[0]}`,
    `- **Natural spray:** ${spotGuide.organicTreatment[1] ?? 'Spray Neem oil (5 ml / 1 spoon per litre water) in the cool evening every 7 days.'}`,
    `- **Shop medicine:** ${spotGuide.chemicalTreatment[0]} (confirm dose with local **KVK officer** first).`,
    `- **Prevent spreading:** ${pack.spacingOrCare}`,
  ].join('\n');
}

function buildYieldAnswer(ctx: OfflineChatContext): string {
  const { inputs, prediction, cluster } = ctx;
  const cropLabel = formatCropLabel(inputs.crop, ctx.language);
  const qPerAcre = (prediction.predictedYield * 4.047).toFixed(1);
  const avgPerAcre = (prediction.regionalAvg * 4.047).toFixed(1);
  const pack = CROP_CARE_PACK[inputs.crop];

  return [
    `**Expected harvest for your ${cropLabel} field in ${inputs.region}:**`,
    `- **Estimated yield:** **${prediction.predictedYield.toFixed(2)} t/ha** (about **${qPerAcre} quintals/acre**).`,
    `- **Area average:** ${prediction.regionalAvg.toFixed(2)} t/ha (~${avgPerAcre} q/acre) · Status: **${prediction.healthStatus}**.`,
    `- **Land group:** ${cluster.name} — best suited for ${cluster.suitedCrops.join(', ')}.`,
    `- **Quick tip to boost harvest:** ${pack.spacingOrCare}`,
  ].join('\n');
}

function buildMarketAnswer(ctx: OfflineChatContext): string {
  const { inputs, language } = ctx;
  const cropLabel = formatCropLabel(inputs.crop, language);
  const rate =
    MANDI_RATES.find((m) => m.commodity.toLowerCase() === inputs.crop.toLowerCase()) ??
    MANDI_RATES[0];
  const changeWord =
    rate.change > 0
      ? `up +${formatINR(rate.change)}`
      : rate.change < 0
      ? `down ${formatINR(rate.change)}`
      : 'steady';

  return [
    `**Latest mandi rate for ${cropLabel}:**`,
    `- **Market:** ${rate.market} (${rate.state}) — ${rate.variety}.`,
    `- **Modal price:** **${formatINR(rate.modalPrice)} / quintal** (${changeWord} today).`,
    `- **Range:** ${formatINR(rate.minPrice)} – ${formatINR(rate.maxPrice)} per quintal.`,
    `- **Tip:** Open **Market Rates** on Home to compare all 15 main crops and tap the bell for price alerts.`,
  ].join('\n');
}

function buildSoilPhAnswer(ctx: OfflineChatContext): string {
  const { inputs, language } = ctx;
  const spec = CROP_SPECS[inputs.crop];
  const cropLabel = formatCropLabel(inputs.crop, language);
  const acidic = inputs.ph < spec.optPh[0];
  const alkaline = inputs.ph > spec.optPh[1];

  const status = acidic
    ? `too sour/acidic for ${cropLabel} (ideal: ${spec.optPh[0]}–${spec.optPh[1]}).`
    : alkaline
    ? `too salty/alkaline for ${cropLabel} (ideal: ${spec.optPh[0]}–${spec.optPh[1]}).`
    : `in the healthy range for ${cropLabel} (ideal: ${spec.optPh[0]}–${spec.optPh[1]}).`;

  return [
    `**Soil check for ${cropLabel} (pH ${inputs.ph}):**`,
    `- **Current status:** Your soil pH is ${status}`,
    acidic
      ? `- **Easy fix:** Add well-rotted compost and ask your KVK officer about agricultural lime (Dolomite) before next sowing.`
      : alkaline
      ? `- **Easy fix:** Mix organic compost + green manure and ask KVK about gypsum to soften salty soil.`
      : `- **Keep it healthy:** Add cow dung compost once a season so roots drink nutrients smoothly.`,
    `- **Free test:** Visit your nearest **Krishi Vigyan Kendra (KVK)** for a Soil Health Card test.`,
  ].join('\n');
}

function buildGeneralHelpAnswer(ctx: OfflineChatContext): string {
  const { inputs, prediction, language } = ctx;
  const cropLabel = formatCropLabel(inputs.crop, language);
  const pack = CROP_CARE_PACK[inputs.crop];
  const qPerAcre = (prediction.predictedYield * 4.047).toFixed(1);

  if (language === 'kn') {
    return [
      `**${cropLabel} (${inputs.region}) — ತ್ವರಿತ ಸಲಹೆ:**`,
      `- **ಹವಾಮಾನ:** ${inputs.temperature}°C, ತೇವಾಂಶ ${inputs.humidity}%, ಅಂದಾಜು ಇಳುವರಿ **${qPerAcre} ಕ್ವಿಂಟಾಲ್/ಎಕರೆ**.`,
      `- **ಗೊಬ್ಬರ:** ${pack.naturalFertilizer}`,
      `- **ನೀರಾವರಿ:** ${pack.wateringTip}`,
      `- **ಸಲಹೆ:** ಮೇಲಿನ 3 ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳನ್ನು ಒತ್ತಿ ಅಥವಾ **ಎಲೆ ವೈದ್ಯ** ದಲ್ಲಿ ಫೋಟೋ ಪರೀಕ್ಷಿಸಿ.`,
    ].join('\n');
  }

  if (language === 'hi') {
    return [
      `**${cropLabel} (${inputs.region}) — तुरंत सलाह:**`,
      `- **मौसम:** ${inputs.temperature}°C, नमी ${inputs.humidity}%, अनुमानित उपज **${qPerAcre} क्विंटल/एकड़**।`,
      `- **खाद:** ${pack.naturalFertilizer}`,
      `- **सिंचाई:** ${pack.wateringTip}`,
      `- **सुझाव:** ऊपर के 3 आसान सवालों पर टैप करें या **पत्ती डॉक्टर** में फोटो जाँचें।`,
    ].join('\n');
  }

  return [
    `**Quick summary for your ${cropLabel} field in ${inputs.region}:**`,
    `- **Current status:** **${prediction.healthStatus}** · ${inputs.temperature}°C, ${inputs.humidity}% humidity · Expected **${qPerAcre} q/acre**.`,
    `- **Natural feed:** ${pack.naturalFertilizer}`,
    `- **Watering:** ${pack.wateringTip}`,
    `- **Ask me about:** fertilizer, watering time, leaf spots/pests, soil pH, harvest estimate, or market price (always double-check chemical sprays with KVK).`,
  ].join('\n');
}

/**
 * Matches the 3 default quick questions verbatim (EN / KN / HI) plus common farmer keywords.
 * Works 100% offline with zero API calls or rate limits!
 */
export function answerWithOfflineDataset(
  question: string,
  ctx: OfflineChatContext
): OfflineChatMatch {
  const q = normalize(question);

  // 1) Exact or keyword match for Quick Question 1: Fertilizer / Compost / Organic
  if (
    q.includes('fertilizer') ||
    q.includes('natural') ||
    q.includes('organic') ||
    q.includes('manure') ||
    q.includes('compost') ||
    q.includes('urea') ||
    q.includes('dap') ||
    q.includes('npk') ||
    q.includes('jeevamrut') ||
    q.includes('gobbar') ||
    q.includes('ಗೊಬ್ಬರ') ||
    q.includes('ಸಾವಯವ') ||
    q.includes('उर्वरक') ||
    q.includes('खाद') ||
    q.includes('जैविक')
  ) {
    return { reply: buildFertilizerAnswer(ctx), confident: true };
  }

  // 2) Exact or keyword match for Quick Question 2: Watering / Irrigation / Rain
  if (
    q.includes('water') ||
    q.includes('irrigat') ||
    q.includes('drip') ||
    q.includes('rain') ||
    q.includes('dry') ||
    q.includes('when to water') ||
    q.includes('ನೀರು') ||
    q.includes('ನೀರಾವರಿ') ||
    q.includes('ಮಳೆ') ||
    q.includes('सिंचाई') ||
    q.includes('पानी') ||
    q.includes('बारिश')
  ) {
    return { reply: buildWateringAnswer(ctx), confident: true };
  }

  // 3) Exact or keyword match for Quick Question 3: Leaf Spots / Disease / Rust / Pest
  if (
    q.includes('leaf') ||
    q.includes('spot') ||
    q.includes('disease') ||
    q.includes('blight') ||
    q.includes('rust') ||
    q.includes('fung') ||
    q.includes('pest') ||
    q.includes('bug') ||
    q.includes('worm') ||
    q.includes('yellow') ||
    q.includes('spray') ||
    q.includes('medicine') ||
    q.includes('ಎಲೆ') ||
    q.includes('ರೋಗ') ||
    q.includes('ಕೀಟ') ||
    q.includes('ಕೊಳೆ') ||
    q.includes('पत्ती') ||
    q.includes('रोग') ||
    q.includes('झुलसा') ||
    q.includes('कीट') ||
    q.includes('दवा') ||
    q.includes('धब्ब')
  ) {
    return { reply: buildLeafSpotsAnswer(ctx), confident: true };
  }

  // 4) Harvest / Yield
  if (
    q.includes('yield') ||
    q.includes('harvest') ||
    q.includes('quintal') ||
    q.includes('output') ||
    q.includes('ಇಳುವರಿ') ||
    q.includes('उपज') ||
    q.includes('पैदावार')
  ) {
    return { reply: buildYieldAnswer(ctx), confident: true };
  }

  // 5) Market Rate / Mandi Price
  if (
    q.includes('price') ||
    q.includes('rate') ||
    q.includes('mandi') ||
    q.includes('market') ||
    q.includes('sell') ||
    q.includes('ಬೆಲೆ') ||
    q.includes('ಮಾರುಕಟ್ಟೆ') ||
    q.includes('भाव') ||
    q.includes('मंडी') ||
    q.includes('दाम')
  ) {
    return { reply: buildMarketAnswer(ctx), confident: true };
  }

  // 6) Soil pH / Acid / Salt
  if (
    q.includes('ph') ||
    q.includes('acid') ||
    q.includes('sour') ||
    q.includes('salt') ||
    q.includes('alkali') ||
    q.includes('lime') ||
    q.includes('gypsum') ||
    q.includes('soil') ||
    q.includes('ಮಣ್ಣು') ||
    q.includes('मिट्टी')
  ) {
    return { reply: buildSoilPhAnswer(ctx), confident: true };
  }

  // 7) Fallback tailored guide (always helpful, never an error)
  return { reply: buildGeneralHelpAnswer(ctx), confident: false };
}
