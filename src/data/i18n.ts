import type { AdvisoryPlan, FarmInputs, Language } from '../types/agri';
import { CROP_SPECS } from './agriData';

export interface Translations {
  brand: string;
  tagline: string;
  navAdvisory: string;
  navLeafDoctor: string;
  navClusters: string;
  navMetrics: string;
  navRoadmap: string;
  loadDemo: string;
  downloadReport: string;
  askAi: string;
  predictedYield: string;
  cropHealth: string;
  farmCluster: string;
  riskLevel: string;
  regionalAvg: string;
  vsRegional: string;
  fieldInputs: string;
  inputsSubtitle: string;
  resetDefaults: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  soilPh: string;
  temperature: string;
  humidity: string;
  rainfall: string;
  cropType: string;
  region: string;
  whatIfTitle: string;
  whatIfSubtitle: string;
  advisoryTitle: string;
  irrigationHeading: string;
  fertilizerHeading: string;
  pestHeading: string;
  limitationsTitle: string;
  limitationsBody: string[];
  leafDoctorTitle: string;
  leafDoctorSubtitle: string;
  modeTabular: string;
  modeScanner: string;
  uploadPrompt: string;
  uploadHint: string;
  scanWithAi: string;
  scanningText: string;
  sampleLeaves: string;
  organicTreatment: string;
  chemicalTreatment: string;
  preventionHeading: string;
  clustersTitle: string;
  clustersSubtitle: string;
  yourFarmLabel: string;
  metricsTitle: string;
  metricsSubtitle: string;
  regressionHeading: string;
  classificationHeading: string;
  featureImportanceHeading: string;
  roadmapTitle: string;
  roadmapSubtitle: string;
  chatTitle: string;
  chatSubtitle: string;
  chatPlaceholder: string;
  quickPrompts: string[];
  healthy: string;
  atRisk: string;
  diseased: string;
  low: string;
  moderate: string;
  high: string;
}

export const I18N: Record<Language, Translations> = {
  en: {
    brand: 'KisanMitra AI',
    tagline: 'Simple Crop Health & Farm Helper',
    navAdvisory: 'Farm Check',
    navLeafDoctor: 'Leaf Check',
    navClusters: 'Farm Type',
    navMetrics: 'Accuracy',
    navRoadmap: 'What’s Next',
    loadDemo: 'Try Sample Farm',
    downloadReport: 'Print Summary',
    askAi: 'Ask Helper',
    predictedYield: 'Expected Harvest',
    cropHealth: 'Crop Health',
    farmCluster: 'Farm Type',
    riskLevel: 'Risk Level',
    regionalAvg: 'Area Average',
    vsRegional: 'vs area average',
    fieldInputs: 'Your Field Details',
    inputsSubtitle: 'Move any slider to see how your harvest changes right away',
    resetDefaults: 'Reset',
    nitrogen: 'Nitrogen — Leaf Growth',
    phosphorus: 'Phosphorus — Root Strength',
    potassium: 'Potassium — Plant Strength',
    soilPh: 'Soil pH — Acid or Sweet',
    temperature: 'Temperature',
    humidity: 'Air Moisture',
    rainfall: 'Season Rain',
    cropType: 'Crop',
    region: 'Location',
    whatIfTitle: 'Harvest Forecast',
    whatIfSubtitle: 'Compares your field against nearby farms',
    advisoryTitle: 'Simple Next Steps',
    irrigationHeading: 'Watering Advice',
    fertilizerHeading: 'Soil & Fertilizer Advice',
    pestHeading: 'Pest & Disease Safety',
    limitationsTitle: 'Good to Know (Important Note)',
    limitationsBody: [
      'These numbers are helpful estimates based on past farm records. Your real harvest depends on seed quality and local soil.',
      'Sudden heavy rain, heatwaves, or new pests can change harvest results.',
      'Please check with your nearest Krishi Vigyan Kendra (KVK) or farm officer before using strong chemical sprays.',
    ],
    leafDoctorTitle: 'Leaf Check — Spot Plant Disease',
    leafDoctorSubtitle: 'Upload a clear leaf photo for instant help, or check using your soil details',
    modeTabular: 'From Soil Details',
    modeScanner: 'From Leaf Photo',
    uploadPrompt: 'Tap here to add a leaf photo',
    uploadHint: 'Auto-shrunk for fast scanning · Works with phone camera',
    scanWithAi: 'Check Leaf Now',
    scanningText: 'Checking leaf photo...',
    sampleLeaves: 'Quick sample photos',
    organicTreatment: 'Natural Remedy',
    chemicalTreatment: 'Store Medicine',
    preventionHeading: 'How to Prevent It',
    clustersTitle: 'Your Farm Type & Similar Fields',
    clustersSubtitle: 'See which growing group your farm belongs to and which crops grow best',
    yourFarmLabel: 'Your Field',
    metricsTitle: 'How Accurate Is KisanMitra?',
    metricsSubtitle: 'Simple accuracy summary of our harvest and health prediction models',
    regressionHeading: 'Harvest Prediction Accuracy',
    classificationHeading: 'Health Detection Accuracy',
    featureImportanceHeading: 'What Affects Harvest Most?',
    roadmapTitle: 'What’s Coming Next',
    roadmapSubtitle: 'Upcoming upgrades to help more farmers with sensors, prices, and voice calls',
    chatTitle: 'Ask KisanMitra',
    chatSubtitle: 'Fast, simple answers using your current field details',
    chatPlaceholder: 'Ask about water, fertilizer, or leaf spots...',
    quickPrompts: [
      'Low-cost natural fertilizer?',
      'Best time to water?',
      'How to stop leaf spots?',
    ],
    healthy: 'Healthy',
    atRisk: 'Needs Care',
    diseased: 'Problem Found',
    low: 'Low',
    moderate: 'Medium',
    high: 'High',
  },
  kn: {
    brand: 'ಕಿಸಾನ್‌ಮಿತ್ರ AI',
    tagline: 'ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಆರೋಗ್ಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ಕೇಂದ್ರ',
    navAdvisory: 'ಸಲಹಾ ಕೇಂದ್ರ',
    navLeafDoctor: 'ಎಲೆ ವೈದ್ಯ',
    navClusters: 'ಹೊಲದ ಪ್ರೊಫೈಲ್',
    navMetrics: 'ML ಮಾಪನಗಳು',
    navRoadmap: 'ಮುಂದಿನ ದೃಷ್ಟಿ',
    loadDemo: 'ಡೆಮೋ ಫಾರ್ಮ್',
    downloadReport: 'ವರದಿ ಮುದ್ರಿಸಿ',
    askAi: 'ಕಿಸಾನ್‌ಮಿತ್ರ ಕೇಳಿ',
    predictedYield: 'ಅಂದಾಜು ಇಳುವರಿ',
    cropHealth: 'ಬೆಳೆ ಆರೋಗ್ಯ',
    farmCluster: 'ಫಾರ್ಮ್ ಕ್ಲಸ್ಟರ್',
    riskLevel: 'ಅಪಾಯದ ಮಟ್ಟ',
    regionalAvg: 'ಪ್ರಾದೇಶಿಕ ಸರಾಸರಿ',
    vsRegional: 'ಪ್ರಾದೇಶಿಕ ಸರಾಸರಿಗೆ ಹೋಲಿಸಿದರೆ',
    fieldInputs: 'ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ವಿವರಗಳು',
    inputsSubtitle: 'ತಕ್ಷಣದ ಇಳುವರಿ ಬದಲಾವಣೆ ನೋಡಲು ಸ್ಲೈಡರ್ ಹೊಂದಿಸಿ',
    resetDefaults: 'ಮರುಹೊಂದಿಸಿ',
    nitrogen: 'ನೈಟ್ರೋಜನ್ (N)',
    phosphorus: 'ಫಾಸ್ಫರಸ್ (P)',
    potassium: 'ಪೊಟ್ಯಾಶಿಯಂ (K)',
    soilPh: 'ಮಣ್ಣಿನ pH',
    temperature: 'ತಾಪಮಾನ',
    humidity: 'ಆರ್ದ್ರತೆ',
    rainfall: 'ಮಳೆ ಪ್ರಮಾಣ',
    cropType: 'ಬೆಳೆಯ ವಿಧ',
    region: 'ಪ್ರದೇಶ',
    whatIfTitle: 'ವಾಟ್-ಇಫ್ ಇಳುವರಿ ಸಿಮ್ಯುಲೇಟರ್',
    whatIfSubtitle: 'ಪ್ರಾದೇಶಿಕ ಸರಾಸರಿ ಮತ್ತು ಗರಿಷ್ಠ ಸಾಮರ್ಥ್ಯದೊಂದಿಗೆ ನೇರ ಹೋಲಿಕೆ',
    advisoryTitle: 'ಕಾರ್ಯಸಾಧ್ಯ ಕೃಷಿ ಸಲಹೆಗಳು',
    irrigationHeading: 'ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ',
    fertilizerHeading: 'ಪೋಷಕಾಂಶ ಮತ್ತು ಗೊಬ್ಬರ ಸಮತೋಲನ',
    pestHeading: 'ಕೀಟ ಮತ್ತು ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ',
    limitationsTitle: 'ಸಲಹಾ ಪಾರದರ್ಶಕತೆ ಮತ್ತು ಮಾದರಿ ಮಿತಿಗಳು',
    limitationsBody: [
      'ಈ ಅಂದಾಜುಗಳು ಪ್ರಾದೇಶಿಕ ಕೃಷಿ ಡೇಟಾಸೆಟ್‌ಗಳ ಮೇಲೆ ಆಧಾರಿತವಾಗಿವೆ; ಸ್ಥಳೀಯ ಮಣ್ಣು ಮತ್ತು ಬೀಜದ ಗುಣಮಟ್ಟದ ಪ್ರಕಾರ ಇಳುವರಿ ಬದಲಾಗಬಹುದು.',
      'ಅನಿರೀಕ್ಷಿತ ಮಳೆ, ಉಷ್ಣಗಾಳಿ ಅಥವಾ ಕೀಟದಾಳಿಗಳಿಂದ ನೈಜ ಇಳುವರಿ ±15–20% ವ್ಯತ್ಯಾಸವಾಗಬಹುದು.',
      'ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಥವಾ ದೊಡ್ಡ ಗೊಬ್ಬರ ಬದಲಾವಣೆಗೆ ಮೊದಲು ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    ],
    leafDoctorTitle: 'ಎಲೆ ವೈದ್ಯ — ಬೆಳೆ ರೋಗ ಪತ್ತೆ',
    leafDoctorSubtitle: 'ಮಣ್ಣು-ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ ಅಥವಾ ಎಲೆಯ ಫೋಟೋ ಸ್ಕ್ಯಾನಿಂಗ್ ಆಯ್ಕೆಮಾಡಿ',
    modeTabular: 'ಅಂಕಿಅಂಶ ವರ್ಗೀಕರಣ',
    modeScanner: 'ಎಲೆ ಫೋಟೋ ಸ್ಕ್ಯಾನರ್',
    uploadPrompt: 'ಎಲೆಯ ಫೋಟೋವನ್ನು ಇಲ್ಲಿ ಹಾಕಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    uploadHint: 'JPG, PNG, WebP ಬೆಂಬಲ · ಮೊಬೈಲ್ ಕ್ಯಾಮೆರಾ ಲಭ್ಯ',
    scanWithAi: 'AI ಮೂಲಕ ಎಲೆ ವಿಶ್ಲೇಷಿಸಿ',
    scanningText: 'ಎಲೆಯ ಕಲೆಗಳು ಮತ್ತು ಬಣ್ಣವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    sampleLeaves: 'ಪರೀಕ್ಷಾ ಮಾದರಿ ಎಲೆಗಳು',
    organicTreatment: 'ಸಾವಯವ ಚಿಕಿತ್ಸೆ',
    chemicalTreatment: 'ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ',
    preventionHeading: 'ಮುಂಜಾಗ್ರತಾ ಕ್ರಮಗಳು',
    clustersTitle: 'ಹೊಲದ ಪ್ರೊಫೈಲ್ — ಬೆಳವಣಿಗೆಯ ಕ್ಲಸ್ಟರ್‌ಗಳು',
    clustersSubtitle: '160 ಕೃಷಿ ದಾಖಲೆಗಳ K-Means ವಿಂಗಡಣೆಯಲ್ಲಿ ನಿಮ್ಮ ಹೊಲದ ಸ್ಥಾನ',
    yourFarmLabel: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಹೊಲ',
    metricsTitle: 'ಮಾದರಿ ಕಾರ್ಯಕ್ಷಮತೆ ಲ್ಯಾಬ್',
    metricsSubtitle: 'ಇಳುವರಿ ಮತ್ತು ರೋಗ ವರ್ಗೀಕರಣ ಮಾದರಿಗಳ ನಿಖರತೆ ಹೋಲಿಕೆ',
    regressionHeading: 'ಇಳುವರಿ ರಿಗ್ರೆಷನ್ ಹೋಲಿಕೆ',
    classificationHeading: 'ರೋಗ ವರ್ಗೀಕರಣ ಮಾಪನಗಳು',
    featureImportanceHeading: 'ಪ್ರಮುಖ ಇಳುವರಿ ಅಂಶಗಳು',
    roadmapTitle: 'ಮುಂದಿನ ಪೀಳಿಗೆಯ ದೃಷ್ಟಿ',
    roadmapSubtitle: 'ರೈತರಿಗಾಗಿ ಮುಂದಿನ ಹಂತದ ತಂತ್ರಜ್ಞಾನ ಯೋಜನೆಗಳು',
    chatTitle: 'ಕಿಸಾನ್‌ಮಿತ್ರ ಕೇಳಿ',
    chatSubtitle: 'ನಿಮ್ಮ ಹೊಲದ ಮಾಹಿತಿ ಆಧಾರಿತ AI ಸಲಹೆಗಾರ',
    chatPlaceholder: 'ಗೊಬ್ಬರ, ನೀರಾವರಿ ಅಥವಾ ರೋಗದ ಬಗ್ಗೆ ಕೇಳಿ...',
    quickPrompts: [
      'ಕಡಿಮೆ ವೆಚ್ಚದ ಸಾವಯವ ಗೊಬ್ಬರ?',
      'ನೀರು ಹಾಯಿಸಲು ಉತ್ತಮ ಸಮಯ?',
      'ಎಲೆ ಕೊಳೆ ರೋಗ ತಡೆಯುವುದು ಹೇಗೆ?',
    ],
    healthy: 'ಆರೋಗ್ಯಕರ',
    atRisk: 'ಅಪಾಯದಲ್ಲಿ',
    diseased: 'ರೋಗಪೀಡಿತ',
    low: 'ಕಡಿಮೆ',
    moderate: 'ಮಧ್ಯಮ',
    high: 'ಹೆಚ್ಚು',
  },
  hi: {
    brand: 'किसानमित्र AI',
    tagline: 'स्मार्ट फसल स्वास्थ्य एवं कृषि सलाहकार',
    navAdvisory: 'सलाह केंद्र',
    navLeafDoctor: 'पत्ती डॉक्टर',
    navClusters: 'खेत प्रोफ़ाइल',
    navMetrics: 'ML मेट्रिक्स',
    navRoadmap: 'आगामी योजना',
    loadDemo: 'डेमो खेत लोड करें',
    downloadReport: 'रिपोर्ट प्रिंट',
    askAi: 'किसानमित्र से पूछें',
    predictedYield: 'अनुमानित उपज',
    cropHealth: 'फसल स्वास्थ्य',
    farmCluster: 'खेत क्लस्टर',
    riskLevel: 'जोखिम स्तर',
    regionalAvg: 'क्षेत्रीय औसत',
    vsRegional: 'क्षेत्रीय औसत की तुलना में',
    fieldInputs: 'मिट्टी और मौसम पैरामीटर',
    inputsSubtitle: 'तुरंत उपज सिमुलेशन देखने के लिए स्लाइडर बदलें',
    resetDefaults: 'रीसेट',
    nitrogen: 'नाइट्रोजन (N)',
    phosphorus: 'फास्फोरस (P)',
    potassium: 'पोटैशियम (K)',
    soilPh: 'मिट्टी का pH',
    temperature: 'तापमान',
    humidity: 'आर्द्रता',
    rainfall: 'वर्षा',
    cropType: 'फसल का प्रकार',
    region: 'क्षेत्र',
    whatIfTitle: 'व्हाट-इफ उपज सिम्युलेटर',
    whatIfSubtitle: 'क्षेत्रीय औसत और अधिकतम क्षमता से लाइव तुलना',
    advisoryTitle: 'कार्यवाही योग्य खेत सलाह',
    irrigationHeading: 'सिंचाई समय-सारिणी',
    fertilizerHeading: 'पोषक तत्व व उर्वरक संतुलन',
    pestHeading: 'कीट और रोग रोकथाम',
    limitationsTitle: 'सलाह पारदर्शिता एवं मॉडल सीमाएँ',
    limitationsBody: [
      'ये अनुमान ऐतिहासिक क्षेत्रीय कृषि डेटासेट पर आधारित हैं; स्थानीय मिट्टी और बीज किस्म के अनुसार वास्तविक उपज भिन्न हो सकती है।',
      'अचानक बारिश, लू या कीट प्रकोप से वास्तविक परिणामों में ±15–20% परिवर्तन संभव है।',
      'रासायनिक कीटनाशक या बड़े उर्वरक बदलाव से पहले निकटतम कृषि विज्ञान केंद्र (KVK) या विशेषज्ञ से परामर्श अवश्य लें।',
    ],
    leafDoctorTitle: 'पत्ती डॉक्टर — फसल रोग पहचान',
    leafDoctorSubtitle: 'मिट्टी-मौसम वर्गीकरण या पत्ती फोटो स्कैनर चुनें',
    modeTabular: 'डेटा वर्गीकरण',
    modeScanner: 'पत्ती फोटो स्कैनर',
    uploadPrompt: 'फसल की पत्ती की फोटो यहाँ छोड़ें या अपलोड करें',
    uploadHint: 'JPG, PNG, WebP समर्थित · मोबाइल कैमरा उपलब्ध',
    scanWithAi: 'AI से पत्ती जाँचें',
    scanningText: 'पत्ती की नसों, धब्बों और रंग की जाँच जारी है...',
    sampleLeaves: 'त्वरित नमूना पत्तियाँ',
    organicTreatment: 'जैविक उपचार',
    chemicalTreatment: 'रासायनिक उपचार',
    preventionHeading: 'खेत बचाव उपाय',
    clustersTitle: 'खेत प्रोफ़ाइल — विकास क्षेत्र क्लस्टर',
    clustersSubtitle: '160 कृषि रिकॉर्ड्स के K-Means क्लस्टर में आपके खेत की स्थिति',
    yourFarmLabel: 'आपका सक्रिय खेत',
    metricsTitle: 'मॉडल प्रदर्शन लैब',
    metricsSubtitle: 'उपज रिग्रेशन व रोग वर्गीकरण मॉडल का तुलनात्मक मूल्यांकन',
    regressionHeading: 'उपज रिग्रेशन बेंचमार्क',
    classificationHeading: 'रोग वर्गीकरण मेट्रिक्स',
    featureImportanceHeading: 'उपज को प्रभावित करने वाले मुख्य कारक',
    roadmapTitle: 'आगामी विज़न रोडमैप',
    roadmapSubtitle: 'ग्रामीण किसानों तक ML प्रभाव पहुँचाने वाली अगली सुविधाएँ',
    chatTitle: 'किसानमित्र से पूछें',
    chatSubtitle: 'आपके लाइव खेत डेटा व पत्ती जाँच पर आधारित AI सहायक',
    chatPlaceholder: 'उर्वरक, सिंचाई या रोग बचाव के बारे में पूछें...',
    quickPrompts: [
      'सस्ता जैविक उर्वरक क्या है?',
      'सिंचाई का सबसे अच्छा समय?',
      'पत्ती झुलसा रोग कैसे रोकें?',
    ],
    healthy: 'स्वस्थ',
    atRisk: 'जोखिम में',
    diseased: 'रोगग्रस्त',
    low: 'कम',
    moderate: 'मध्यम',
    high: 'उच्च',
  },
};

export function buildLocalizedAdvisory(inputs: FarmInputs, lang: Language): AdvisoryPlan {
  const spec = CROP_SPECS[inputs.crop];
  const irrigation: string[] = [];
  const fertilizer: string[] = [];
  const pestPrevention: string[] = [];

  const isLowRain = inputs.rainfall < spec.optRainfall[0];
  const isHighRain = inputs.rainfall > spec.optRainfall[1];
  const isHighTemp = inputs.temperature > spec.optTemp[1];
  const isLowN = inputs.nitrogen < spec.optN * 0.78;
  const isHighN = inputs.nitrogen > spec.optN * 1.28;
  const isLowP = inputs.phosphorus < spec.optP * 0.75;
  const isLowK = inputs.potassium < spec.optK * 0.75;
  const isAcidic = inputs.ph < spec.optPh[0];
  const isAlkaline = inputs.ph > spec.optPh[1];
  const isHumid = inputs.humidity > 78;

  if (lang === 'kn') {
    if (isLowRain || isHighTemp) {
      irrigation.push(`ಮಳೆ ಕಡಿಮೆ/ತಾಪಮಾನ ಹೆಚ್ಚು (${inputs.temperature}°C): ಸಂಜೆ 5 ಗಂಟೆಯ ನಂತರ ಹನಿ ನೀರಾವರಿ ಮೂಲಕ ನೀರು ನೀಡಿ.`);
      irrigation.push('ತೇವಾಂಶ ಕಾಪಾಡಲು ಬೆಳೆಯ ಸಾಲುಗಳ ನಡುವೆ ಸಾವಯವ ಮಲ್ಚಿಂಗ್ (ಒಣಹುಲ್ಲು) ಹರಡಿ.');
    } else if (isHighRain) {
      irrigation.push(`ಹೆಚ್ಚಿನ ಮಳೆ (${inputs.rainfall} mm): ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಬಸಿ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.`);
      irrigation.push('ಮಣ್ಣಿನ ತೇವಾಂಶ 70% ಕ್ಕಿಂತ ಕಡಿಮೆಯಾಗುವವರೆಗೆ ಹೆಚ್ಚುವರಿ ನೀರಾವರಿ ತಡೆಹಿಡಿಯಿರಿ.');
    } else {
      irrigation.push(`${inputs.crop} ಬೆಳೆಗೆ ಪ್ರಸ್ತುತ ಮಳೆ (${inputs.rainfall} mm) ಸಮತೋಲಿತವಾಗಿದೆ; 5–7 ದಿನಕ್ಕೊಮ್ಮೆ ಲಘು ನೀರಾವರಿ ಸಾಕು.`);
    }

    if (isLowN) {
      fertilizer.push(`ನೈಟ್ರೋಜನ್ ಕೊರತೆ (${inputs.nitrogen} kg/ha): ಎಕರೆಗೆ 20–25 ಕೆಜಿ ಯೂರಿಯಾವನ್ನು ಎರಡು ಕಂತುಗಳಲ್ಲಿ ಅಥವಾ ಜೀವಾಮೃತದೊಂದಿಗೆ ನೀಡಿ.`);
    } else if (isHighN) {
      fertilizer.push(`ನೈಟ್ರೋಜನ್ ಹೆಚ್ಚಾಗಿದೆ (${inputs.nitrogen} kg/ha): ತಾತ್ಕಾಲಿಕವಾಗಿ ಯೂರಿಯಾ ನಿಲ್ಲಿಸಿ; ಹೆಚ್ಚುವರಿ ಎಲೆ ಬೆಳವಣಿಗೆ ಕೀಟಗಳನ್ನು ಆಕರ್ಷಿಸುತ್ತದೆ.`);
    } else {
      fertilizer.push(`ನೈಟ್ರೋಜನ್ (${inputs.nitrogen} kg/ha) ಸೂಕ್ತ ಮಟ್ಟದಲ್ಲಿದೆ; ಹೂ ಬಿಡುವ ಹಂತದಲ್ಲಿ ಸಮತೋಲನ ಕಾಪಾಡಿ.`);
    }
    if (isLowP || isLowK) {
      fertilizer.push(`ಪೋಷಕಾಂಶ ಸಮತೋಲನಕ್ಕಾಗಿ SSP (${isLowP ? 'ಕೊರತೆ' : 'ಸಮರ್ಪಕ'}) ಮತ್ತು MOP ಪೊಟ್ಯಾಷ್ (${isLowK ? 'ಕೊರತೆ' : 'ಸಮರ್ಪಕ'}) ಬಳಸಿ.`);
    }
    if (isAcidic) {
      fertilizer.push(`ಮಣ್ಣು ಆಮ್ಲೀಯವಾಗಿದೆ (pH ${inputs.ph}): ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ನಂತರ ಕೃಷಿ ಸುಣ್ಣ (Dolomite) ಸೇರಿಸಿ.`);
    } else if (isAlkaline) {
      fertilizer.push(`ಮಣ್ಣು ಕ್ಷಾರೀಯವಾಗಿದೆ (pH ${inputs.ph}): ಜಿಪ್ಸಂ ಮತ್ತು ಕಾಂಪೋಸ್ಟ್ ಗೊಬ್ಬರ ಬಳಸಿ pH ಸಮತೋಲನಗೊಳಿಸಿ.`);
    }

    if (isHumid) {
      pestPrevention.push(`ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ (${inputs.humidity}%): ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಅಪಾಯವಿದೆ. ಬೇವಿನ ಎಣ್ಣೆ (5 ml/L) ಮುಂಜಾಗ್ರತಾ ಸಿಂಪಡಣೆ ಮಾಡಿ.`);
      pestPrevention.push('ಕೆಳಭಾಗದ ಹಳೆಯ ಎಲೆಗಳನ್ನು ತೆಗೆದು ಗಾಳಿಯಾಡುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ.');
    } else {
      pestPrevention.push('ಪ್ರತಿ 7 ದಿನಕ್ಕೊಮ್ಮೆ ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ರಸಹೀರುವ ಕೀಟಗಳು ಅಥವಾ ಚುಕ್ಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.');
    }
    pestPrevention.push('ಕೀಟ ನಿರ್ವಹಣೆಗೆ ಪ್ರತಿ ಎಕರೆಗೆ 6–8 ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ.');
    return { irrigation, fertilizer, pestPrevention };
  }

  if (lang === 'hi') {
    if (isLowRain || isHighTemp) {
      irrigation.push(`कम वर्षा/उच्च तापमान (${inputs.temperature}°C): शाम 5 बजे के बाद ड्रिप या हल्की सिंचाई करें ताकि वाष्पीकरण कम हो।`);
      irrigation.push('मिट्टी की नमी बचाने के लिए पुआल या सूखी पत्तियों की मल्चिंग बिछाएँ।');
    } else if (isHighRain) {
      irrigation.push(`अधिक वर्षा (${inputs.rainfall} mm): खेत में जलभराव रोकने हेतु जल-निकासी नालियाँ साफ रखें।`);
      irrigation.push('ऊपरी 5 सेमी मिट्टी सूखने तक अतिरिक्त सिंचाई रोक दें।');
    } else {
      irrigation.push(`${inputs.crop} के लिए वर्षा (${inputs.rainfall} mm) अनुकूल है; 5–7 दिनों के अंतराल पर हल्की सिंचाई बनाए रखें।`);
    }

    if (isLowN) {
      fertilizer.push(`नाइट्रोजन कम है (${inputs.nitrogen} kg/ha): दो किस्तों में संतुलित यूरिया या वर्मीकम्पोस्ट/जीवामृत दें।`);
    } else if (isHighN) {
      fertilizer.push(`नाइट्रोजन अधिक है (${inputs.nitrogen} kg/ha): फिलहाल यूरिया रोकें, अधिक कोमल पत्तियों से कीट बढ़ते हैं।`);
    } else {
      fertilizer.push(`नाइट्रोजन (${inputs.nitrogen} kg/ha) आदर्श स्तर पर है; फूल आने के चरण में निगरानी रखें।`);
    }
    if (isLowP || isLowK) {
      fertilizer.push(`जड़ मजबूती और दाने की गुणवत्ता के लिए फास्फोरस (SSP) एवं पोटाश (MOP) की कमी पूरी करें।`);
    }
    if (isAcidic) {
      fertilizer.push(`मिट्टी अम्लीय है (pH ${inputs.ph}): मिट्टी जाँच के बाद कृषि चूना या डोलोमाइट मिलाएँ।`);
    } else if (isAlkaline) {
      fertilizer.push(`मिट्टी क्षारीय है (pH ${inputs.ph}): जिप्सम व हरी खाद से pH संतुलित करें।`);
    }

    if (isHumid) {
      pestPrevention.push(`उच्च आर्द्रता (${inputs.humidity}%): फफूंद रोग का खतरा अधिक है। नीम तेल (5 ml/L) का निवारक छिड़काव करें।`);
      pestPrevention.push('हवा के प्रवाह हेतु निचली प्रभावित पत्तियाँ हटा दें।');
    } else {
      pestPrevention.push('हर 7 दिन में पत्तियों के निचले हिस्से पर रसचूसक कीट व धब्बों की जाँच करें।');
    }
    pestPrevention.push('प्रारंभिक निगरानी के लिए प्रति एकड़ 6–8 पीले स्टिकी ट्रैप लगाएँ।');
    return { irrigation, fertilizer, pestPrevention };
  }

  // English default — short, warm, everyday farmer language
  if (isLowRain || isHighTemp) {
    irrigation.push(
      'Water is low or weather is hot — water your field in the evening (after 5 PM) so sun does not dry it.'
    );
    irrigation.push(
      'Spread dry straw or leaves on the soil to keep roots cool and damp.'
    );
  } else if (isHighRain) {
    irrigation.push(
      'Lots of rain — keep small side drains open so water does not sit around roots.'
    );
    irrigation.push(
      'Stop extra watering until the top soil feels slightly dry in your hand.'
    );
  } else {
    irrigation.push(
      `Rain is just right for ${inputs.crop}. Give light water every 5–7 days if the soil feels dry.`
    );
    irrigation.push(
      'Make sure the crop gets steady water when flowers and grains start growing.'
    );
  }

  if (isLowN) {
    fertilizer.push(
      'Your soil needs more plant food — add cow dung compost or give urea in 2 small splits.'
    );
  } else if (isHighN) {
    fertilizer.push(
      'You already have plenty of urea/nitrogen — pause adding more so leaves do not attract bugs.'
    );
  } else {
    fertilizer.push(
      `Your soil food looks good for ${inputs.crop} right now. No extra urea needed today.`
    );
  }

  if (isLowP) {
    fertilizer.push('Roots could be stronger — ask your farm store for SSP phosphate fertilizer.');
  }
  if (isLowK) {
    fertilizer.push('Plants need extra strength for dry days — mix wood ash compost or a little potash (MOP).');
  }
  if (isAcidic) {
    fertilizer.push('Your soil feels a little sour — ask your local KVK officer about adding farm lime.');
  } else if (isAlkaline) {
    fertilizer.push('Your soil is a little salty — add compost and green manure to soften it.');
  }

  if (isHumid) {
    pestPrevention.push(
      'Air is very damp — spots can grow on wet leaves. Spray mild Neem oil water in the morning.'
    );
    pestPrevention.push('Remove crowded bottom leaves so air flows through and dries morning dew.');
  } else if (isHighTemp) {
    pestPrevention.push('Hot dry days bring tiny mites and bugs — check under leaves once a week.');
  } else {
    pestPrevention.push('Walk along the edges of your field once a week to look for early spots or insects.');
  }
  pestPrevention.push('Hang 6–8 yellow sticky cards per acre to catch flying pests cheaply.');

  return { irrigation, fertilizer, pestPrevention };
}
