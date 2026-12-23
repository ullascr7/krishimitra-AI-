import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Leaf,
  Loader2,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Upload,
} from 'lucide-react';
import type {
  FarmInputs,
  Language,
  LeafScanResult,
  TabularClassificationResult,
} from '../types/agri';
import { SAMPLE_LEAF_PRESETS } from '../data/agriData';
import type { Translations } from '../data/i18n';
import {
  LEAF_CROP_DATASET,
  analyzeLeafLocally,
  detectCropFromFilename,
  findCropEntry,
  type LeafCropId,
  type LocalAnalysisOutput,
} from '../data/leafDiseaseDataset';
import { identifyCropWithServer } from '../services/mlApi';
import { VoiceReaderButton } from './VoiceReaderButton';

interface LeafDoctorProps {
  inputs: FarmInputs;
  language: Language;
  tabularResult: TabularClassificationResult;
  leafResult: LeafScanResult | null;
  onLeafResultChange: (res: LeafScanResult | null) => void;
  t: Translations;
}

/**
 * Tiny client-side resize (~15-25 KB JPEG) for fast, silent background crop identification.
 */
async function compressForCropId(sourceUrl: string, maxDim = 384, quality = 0.65): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(sourceUrl);
    img.src = sourceUrl;
  });
}

function getFriendlyCondition(label: string, crop: string, lang: Language) {
  const map: Record<
    string,
    { title: Record<Language, string>; desc: Record<Language, string>; tip: Record<Language, string>; icon: typeof Leaf }
  > = {
    Healthy: {
      title: {
        en: `Your ${crop} looks healthy!`,
        kn: `ನಿಮ್ಮ ${crop} ಆರೋಗ್ಯವಾಗಿದೆ!`,
        hi: `आपकी ${crop} स्वस्थ है!`,
      },
      desc: {
        en: 'Your soil food, rain, and weather are well balanced right now.',
        kn: 'ಮಣ್ಣು, ಮಳೆ ಮತ್ತು ಹವಾಮಾನ ಈಗ ಉತ್ತಮವಾಗಿವೆ.',
        hi: 'मिट्टी, पानी और मौसम अभी बिल्कुल सही हैं।',
      },
      tip: {
        en: 'No spray needed today. Just walk the edges once a week to check leaves.',
        kn: 'ಇಂದು ಯಾವುದೇ ಔಷಧಿ ಬೇಡ. ವಾರಕ್ಕೊಮ್ಮೆ ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
        hi: 'आज किसी दवा की ज़रूरत नहीं। हफ्ते में एक बार पत्तियाँ देख लें।',
      },
      icon: CheckCircle2,
    },
    'Fungal Blight Risk': {
      title: {
        en: 'Watch out: Wet weather can bring leaf spots',
        kn: 'ಎಚ್ಚರಿಕೆ: ತೇವ ಹವಾಮಾನದಿಂದ ಎಲೆ ಕಲೆ ಬರಬಹುದು',
        hi: 'सावधान: नमी से पत्तियों पर दाग लग सकते हैं',
      },
      desc: {
        en: 'High air moisture or rain helps plant fungus grow on damp leaves.',
        kn: 'ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ ಮತ್ತು ಮಳೆಯಿಂದ ಎಲೆಗಳ ಮೇಲೆ ಶಿಲೀಂಧ್ರ ಬೆಳೆಯಬಹುದು.',
        hi: 'ज़्यादा नमी या बारिश से गीली पत्तियों पर फफूंद लग सकती है।',
      },
      tip: {
        en: 'Water near roots (not leaves), clear extra water, and spray mild Neem water if spots appear.',
        kn: 'ಬೇರಿಗೆ ನೀರು ಹಾಯಿಸಿ, ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿ. ಕಲೆ ಕಂಡರೆ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.',
        hi: 'पानी जड़ों में दें, खेत में पानी जमा न होने दें और दाग दिखें तो नीम तेल छिड़कें।',
      },
      icon: Droplets,
    },
    'Nutrient Deficiency': {
      title: {
        en: 'Your soil is hungry for plant food',
        kn: 'ನಿಮ್ಮ ಮಣ್ಣಿಗೆ ಹೆಚ್ಚಿನ ಪೋಷಕಾಂಶ ಬೇಕು',
        hi: 'आपकी मिट्टी को खाद की ज़रूरत है',
      },
      desc: {
        en: 'Low soil nutrients can turn leaves pale yellow and reduce harvest.',
        kn: 'ಪೋಷಕಾಂಶ ಕಡಿಮೆಯಾದರೆ ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಇಳುವರಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
        hi: 'खाद की कमी से पत्तियाँ पीली पड़ती हैं और पैदावार घटती है।',
      },
      tip: {
        en: 'Add cow dung compost or split urea dose close to plant roots.',
        kn: 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಅಥವಾ ಯೂರಿಯಾವನ್ನು ಎರಡು ಕಂತುಗಳಲ್ಲಿ ಬೇರಿಗೆ ನೀಡಿ.',
        hi: 'गोबर खाद डालें या थोड़ी-थोड़ी मात्रा में यूरिया दें।',
      },
      icon: Sprout,
    },
    'Heat / Water Stress': {
      title: {
        en: 'Your crop is too hot or thirsty',
        kn: 'ನಿಮ್ಮ ಬೆಳೆಗೆ ಬಿಸಿಲು ಮತ್ತು ನೀರಿನ ಕೊರತೆಯಿದೆ',
        hi: 'आपकी फसल गर्मी या पानी की कमी से परेशान है',
      },
      desc: {
        en: 'Very warm air and low rain can dry out leaves quickly.',
        kn: 'ತುಂಬಾ ಬಿಸಿಲು ಮತ್ತು ಕಡಿಮೆ ಮಳೆಯಿಂದ ಎಲೆಗಳು ಬಾಡುತ್ತವೆ.',
        hi: 'तेज़ गर्मी और कम बारिश से पत्तियाँ मुरझा सकती हैं।',
      },
      tip: {
        en: 'Water after 5 PM in the evening and cover soil with dry straw to hold moisture.',
        kn: 'ಸಂಜೆ 5 ಗಂಟೆಯ ನಂತರ ನೀರು ಹಾಯಿಸಿ ಮತ್ತು ಒಣಹುಲ್ಲು ಹರಡಿ ತೇವಾಂಶ ಉಳಿಸಿ.',
        hi: 'शाम 5 बजे के बाद पानी दें और ज़मीन पर सूखी घास/पुआल बिछाएँ।',
      },
      icon: Flame,
    },
    'pH Imbalance': {
      title: {
        en: 'Your soil is too sour or salty',
        kn: 'ನಿಮ್ಮ ಮಣ್ಣು ತುಂಬಾ ಆಮ್ಲೀಯ ಅಥವಾ ಕ್ಷಾರೀಯವಾಗಿದೆ',
        hi: 'आपकी मिट्टी ज़्यादा खट्टी या खारी है',
      },
      desc: {
        en: 'When soil balance is off, plants cannot drink fertilizer properly.',
        kn: 'ಮಣ್ಣಿನ ಸಮತೋಲನ ತಪ್ಪಿದರೆ ಗೊಬ್ಬರ ಸಸ್ಯಕ್ಕೆ ಸರಿಯಾಗಿ ತಲುಪುವುದಿಲ್ಲ.',
        hi: 'मिट्टी का संतुलन बिगड़ने से पौधे खाद नहीं सोख पाते।',
      },
      tip: {
        en: 'Get a free Soil Health Card test at KVK. Compost helps balance soil gently.',
        kn: 'KVK ಯಲ್ಲಿ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ. ಕಾಂಪೋಸ್ಟ್ ಗೊಬ್ಬರ ಮಣ್ಣನ್ನು ಸಮತೋಲನಗೊಳಿಸುತ್ತದೆ.',
        hi: 'KVK में मिट्टी जाँच कराएँ। देसी खाद डालने से मिट्टी धीरे-धीरे सुधरती है।',
      },
      icon: Leaf,
    },
  };

  const entry = map[label] ?? map.Healthy;
  return {
    title: entry.title[lang],
    desc: entry.desc[lang],
    tip: entry.tip[lang],
    Icon: entry.icon,
  };
}

function getRiskWord(prob: number, isHealthyRow: boolean, lang: Language) {
  if (isHealthyRow) {
    if (prob >= 45)
      return {
        text: lang === 'kn' ? 'ಉತ್ತಮ' : lang === 'hi' ? 'अच्छी' : 'Good',
        cls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        bar: 'bg-emerald-500',
      };
    if (prob >= 25)
      return {
        text: lang === 'kn' ? 'ಮಧ್ಯಮ' : lang === 'hi' ? 'ठीक-ठाक' : 'Fair',
        cls: 'text-amber-800 bg-amber-50 border-amber-200',
        bar: 'bg-amber-500',
      };
    return {
      text: lang === 'kn' ? 'ಗಮನಿಸಿ' : lang === 'hi' ? 'ध्यान दें' : 'Low',
      cls: 'text-red-700 bg-red-50 border-red-200',
      bar: 'bg-red-500',
    };
  }
  if (prob >= 35)
    return {
      text: lang === 'kn' ? 'ಹೆಚ್ಚು ಅಪಾಯ' : lang === 'hi' ? 'ज़्यादा खतरा' : 'High Risk',
      cls: 'text-red-700 bg-red-50 border-red-200',
      bar: 'bg-red-500',
    };
  if (prob >= 18)
    return {
      text: lang === 'kn' ? 'ಗಮನವಿಡಿ' : lang === 'hi' ? 'ध्यान रखें' : 'Watch Out',
      cls: 'text-amber-800 bg-amber-50 border-amber-200',
      bar: 'bg-amber-500',
    };
  return {
    text: lang === 'kn' ? 'ಸುರಕ್ಷಿತ' : lang === 'hi' ? 'सुरक्षित' : 'Safe',
    cls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    bar: 'bg-emerald-500',
  };
}

function getSimpleRiskName(label: string, lang: Language) {
  const names: Record<string, Record<Language, { title: string; hint: string }>> = {
    Healthy: {
      en: { title: 'Overall Health', hint: 'How happy your crop feels right now' },
      kn: { title: 'ಒಟ್ಟು ಆರೋಗ್ಯ', hint: 'ಬೆಳೆ ಈಗ ಎಷ್ಟು ಆರೋಗ್ಯವಾಗಿದೆ' },
      hi: { title: 'कुल सेहत', hint: 'आपकी फसल अभी कितनी ठीक है' },
    },
    'Fungal Blight Risk': {
      en: { title: 'Rain / Leaf Spot Risk', hint: 'Wet air can cause brown spots on leaves' },
      kn: { title: 'ಮಳೆ / ಎಲೆ ಕಲೆ ಅಪಾಯ', hint: 'ತೇವದಿಂದ ಎಲೆಗೆ ಕಲೆ ಬರಬಹುದು' },
      hi: { title: 'बारिश / दाग का खतरा', hint: 'नमी से पत्तियों पर दाग लग सकते हैं' },
    },
    'Nutrient Deficiency': {
      en: { title: 'Hungry Soil Risk', hint: 'Not enough natural food in the soil' },
      kn: { title: 'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ ಕೊರತೆ', hint: 'ಮಣ್ಣಿಗೆ ಗೊಬ್ಬರ ಬೇಕಾಗಬಹುದು' },
      hi: { title: 'खाद की कमी का खतरा', hint: 'मिट्टी में पोषण कम है' },
    },
    'Heat / Water Stress': {
      en: { title: 'Heat & Dryness Risk', hint: 'Very hot air or too little water' },
      kn: { title: 'ಬಿಸಿಲು & ನೀರಿನ ಕೊರತೆ', hint: 'ತುಂಬಾ ಬಿಸಿ ಅಥವಾ ಒಣ ಮಣ್ಣು' },
      hi: { title: 'गर्मी व सूखे का खतरा', hint: 'तेज़ गर्मी या पानी की कमी' },
    },
    'pH Imbalance': {
      en: { title: 'Soil Sourness Risk', hint: 'Soil too sour or too salty for roots' },
      kn: { title: 'ಮಣ್ಣಿನ ಹುಳಿ / ಉಪ್ಪು', hint: 'ಮಣ್ಣಿನ ಸಮತೋಲನ ಸರಿಯಿಲ್ಲ' },
      hi: { title: 'मिट्टी खट्टी / खारी', hint: 'जड़ें खाद ठीक से नहीं ले पातीं' },
    },
  };
  return names[label]?.[lang] ?? { title: label, hint: '' };
}

function getCropDisplayName(cropEntry: (typeof LEAF_CROP_DATASET)[number], lang: Language) {
  if (lang === 'kn') return `${cropEntry.localNames.kn} — ${cropEntry.label}`;
  if (lang === 'hi') return `${cropEntry.localNames.hi} — ${cropEntry.label}`;
  return cropEntry.label;
}

function getCropChipName(cropEntry: (typeof LEAF_CROP_DATASET)[number], lang: Language) {
  if (lang === 'kn') return cropEntry.localNames.kn;
  if (lang === 'hi') return cropEntry.localNames.hi;
  return cropEntry.shortName;
}

const VALID_CROP_IDS = new Set<string>(LEAF_CROP_DATASET.map((c) => c.id));

export function LeafDoctor({
  inputs,
  language,
  tabularResult,
  leafResult,
  onLeafResultChange,
  t,
}: LeafDoctorProps) {
  const defaultPreset = SAMPLE_LEAF_PRESETS[1];
  const initialCropId: LeafCropId | 'auto' =
    leafResult?.cropDetected && leafResult.cropDetected !== 'Select Your Crop Below'
      ? findCropEntry(leafResult.cropDetected).id
      : findCropEntry(defaultPreset.crop).id;

  const [mode, setMode] = useState<'tabular' | 'scanner'>('scanner');
  const [selectedCropId, setSelectedCropId] = useState<LeafCropId | 'auto'>(initialCropId);
  const [userPickedCrop, setUserPickedCrop] = useState<boolean>(false);
  const [suggestedCropId, setSuggestedCropId] = useState<LeafCropId | null>(null);
  const [identifyingCrop, setIdentifyingCrop] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string>(leafResult?.imageUrl || defaultPreset.imageUrl);
  const [isUploadedImage, setIsUploadedImage] = useState<boolean>(
    Boolean(leafResult && leafResult.source !== 'sample-preview')
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    leafResult && leafResult.source !== 'sample-preview' ? '' : defaultPreset.id
  );
  const [notALeafFlag, setNotALeafFlag] = useState<boolean>(false);
  const [needsCropConfirm, setNeedsCropConfirm] = useState<boolean>(false);
  const [scanning, setScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [showTechMetrics, setShowTechMetrics] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scanTokenRef = useRef<number>(0);

  const selectedCropEntry = selectedCropId !== 'auto' ? findCropEntry(selectedCropId) : null;
  const activeResult: LeafScanResult =
    leafResult ??
    SAMPLE_LEAF_PRESETS.find((p) => p.id === selectedPresetId)?.expectedPreview ??
    defaultPreset.expectedPreview;

  const runLocalScan = async (
    imageSourceUrl: string,
    cropId: LeafCropId | null,
    options?: { clearFirst?: boolean; fallbackPreset?: LeafScanResult; token?: number }
  ) => {
    const token = options?.token ?? ++scanTokenRef.current;
    setScanning(true);
    setScanError(null);
    setNotALeafFlag(false);
    if (options?.clearFirst) {
      onLeafResultChange(null);
    }

    try {
      const res: LocalAnalysisOutput = await analyzeLeafLocally(imageSourceUrl, cropId, language);
      if (token !== scanTokenRef.current) return;
      setNotALeafFlag(Boolean(res.notALeaf));
      setNeedsCropConfirm(Boolean(res.needsCropConfirm));
      onLeafResultChange({
        diseaseLabel: res.diseaseLabel,
        confidence: res.confidence,
        severity: res.severity,
        isHealthy: res.isHealthy,
        cropDetected: res.cropDetected,
        summary: res.summary,
        symptoms: res.symptoms,
        organicTreatment: res.organicTreatment,
        chemicalTreatment: res.chemicalTreatment,
        prevention: res.prevention,
        imageUrl: imageSourceUrl,
        source: 'local-dataset',
        pixelStats: res.pixelStats,
      });
    } catch (err: unknown) {
      if (token !== scanTokenRef.current) return;
      if (options?.fallbackPreset) {
        onLeafResultChange(options.fallbackPreset);
      } else {
        const msg =
          err instanceof Error ? err.message : 'Unable to read this photo. Please try a JPG or PNG file.';
        setScanError(msg);
      }
    } finally {
      if (token === scanTokenRef.current) {
        setScanning(false);
      }
    }
  };

  /**
   * Silently asks the server to identify which of the 15 crops the leaf is.
   * Never blocks or shows 503 errors if unavailable — simply upgrades the label when online.
   */
  const runSilentCropDetect = async (
    dataUrl: string,
    token: number,
    manualCropLocked: boolean,
    currentCrop: LeafCropId | 'auto'
  ) => {
    setIdentifyingCrop(true);
    try {
      const tiny = await compressForCropId(dataUrl, 384, 0.65);
      const match = await identifyCropWithServer({
        imageBase64: tiny,
        mimeType: 'image/jpeg',
        timeoutMs: 4500,
      });
      if (token !== scanTokenRef.current) return;
      if (match && VALID_CROP_IDS.has(match.cropId)) {
        const detectedId = match.cropId as LeafCropId;
        if (!manualCropLocked) {
          setSelectedCropId(detectedId);
          setNeedsCropConfirm(false);
          setSuggestedCropId(null);
          void runLocalScan(dataUrl, detectedId, { clearFirst: false, token });
        } else if (detectedId !== currentCrop) {
          setSuggestedCropId(detectedId);
        }
      }
    } finally {
      if (token === scanTokenRef.current) {
        setIdentifyingCrop(false);
      }
    }
  };

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setScanError(
        language === 'kn'
          ? 'ದಯವಿಟ್ಟು JPG, PNG ಅಥವಾ WebP ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ.'
          : language === 'hi'
          ? 'कृपया JPG, PNG या WebP फोटो चुनें।'
          : 'Please choose a photo file (JPG, PNG, or WebP).'
      );
      return;
    }

    const token = ++scanTokenRef.current;
    const filenameCropId = detectCropFromFilename(file.name);

    // Crucial fix: NEVER silently fall back to the Tomato sample preset when uploading a new photo!
    const cropToUse: LeafCropId | null = filenameCropId
      ? filenameCropId
      : userPickedCrop && selectedCropId !== 'auto'
      ? selectedCropId
      : null;

    if (filenameCropId) {
      setSelectedCropId(filenameCropId);
      setNeedsCropConfirm(false);
    } else if (!userPickedCrop) {
      setSelectedCropId('auto');
      setNeedsCropConfirm(true);
    }

    setSuggestedCropId(null);
    onLeafResultChange(null);
    setNotALeafFlag(false);
    setScanError(null);
    setSelectedPresetId('');
    setIsUploadedImage(true);
    setScanning(true);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        setPreviewUrl(dataUrl);
        void runLocalScan(dataUrl, cropToUse, { clearFirst: false, token });
        if (!filenameCropId) {
          void runSilentCropDetect(dataUrl, token, userPickedCrop && cropToUse !== null, cropToUse ?? 'auto');
        }
      } else {
        setScanning(false);
      }
    };
    reader.onerror = () => {
      setScanning(false);
      setScanError('Could not load that image file. Please try another photo.');
    };
    reader.readAsDataURL(file);
  };

  const handleCropChange = (nextVal: string) => {
    setSuggestedCropId(null);
    setScanError(null);

    if (nextVal === 'auto') {
      setSelectedCropId('auto');
      setUserPickedCrop(false);
      setNeedsCropConfirm(true);
      if (previewUrl) {
        void runLocalScan(previewUrl, null, { clearFirst: true });
      }
      return;
    }

    const nextCropId = nextVal as LeafCropId;
    setSelectedCropId(nextCropId);
    setUserPickedCrop(true);
    setNeedsCropConfirm(false);
    if (previewUrl) {
      void runLocalScan(previewUrl, nextCropId, { clearFirst: true });
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = SAMPLE_LEAF_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const presetCropId = findCropEntry(preset.crop).id;
    setSelectedPresetId(preset.id);
    setSelectedCropId(presetCropId);
    // Do NOT lock userPickedCrop on sample previews so uploading a Coffee leaf next won't default to Tomato!
    setUserPickedCrop(false);
    setSuggestedCropId(null);
    setNeedsCropConfirm(false);
    setIdentifyingCrop(false);
    setPreviewUrl(preset.imageUrl);
    setIsUploadedImage(false);
    setScanError(null);
    setNotALeafFlag(false);
    void runLocalScan(preset.imageUrl, presetCropId, {
      clearFirst: false,
      fallbackPreset: preset.expectedPreview,
    });
  };

  const verdictTheme = notALeafFlag
    ? {
        box: 'bg-amber-50/90 border-amber-300',
        pill: 'bg-amber-600 text-white',
        statusText:
          language === 'kn'
            ? 'ಸ್ಪಷ್ಟ ಎಲೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'
            : language === 'hi'
            ? 'साफ़ पत्ती की फोटो अपलोड करें'
            : 'Upload Clear Leaf Photo',
        icon: AlertTriangle,
        iconCls: 'text-amber-600',
      }
    : activeResult.isHealthy
    ? {
        box: 'bg-emerald-50/90 border-emerald-300',
        pill: 'bg-emerald-600 text-white',
        statusText:
          language === 'kn'
            ? 'ಆರೋಗ್ಯವಾಗಿದೆ — ಚಿಂತೆ ಬೇಡ'
            : language === 'hi'
            ? 'स्वस्थ है — चिंता की बात नहीं'
            : 'Healthy — No spray needed',
        icon: CheckCircle2,
        iconCls: 'text-emerald-600',
      }
    : activeResult.severity === 'High'
    ? {
        box: 'bg-red-50/85 border-red-300',
        pill: 'bg-red-600 text-white',
        statusText:
          language === 'kn'
            ? 'ತುರ್ತು — ಇಂದೇ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ'
            : language === 'hi'
            ? 'ज़रूरी — आज ही उपाय करें'
            : 'Act Today — Treat soon',
        icon: AlertTriangle,
        iconCls: 'text-red-600',
      }
    : {
        box: 'bg-amber-50/90 border-amber-300',
        pill: 'bg-amber-600 text-white',
        statusText:
          language === 'kn'
            ? 'ಗಮನವಿಡಿ — ಚಿಕಿತ್ಸೆ ನೀಡಿ'
            : language === 'hi'
            ? 'ध्यान दें — उपचार करें'
            : 'Treat Early — Watch closely',
        icon: AlertTriangle,
        iconCls: 'text-amber-600',
      };

  const VerdictIcon = verdictTheme.icon;
  const doFirstStep = notALeafFlag
    ? activeResult.organicTreatment[0] || 'Take a bright close-up photo of one leaf.'
    : activeResult.isHealthy
    ? activeResult.organicTreatment[0] || 'Keep checking leaves once a week.'
    : activeResult.organicTreatment[0] || activeResult.prevention[0] || 'Check affected leaves today.';

  const soilVerdict = getFriendlyCondition(tabularResult.predictedClass, inputs.crop, language);
  const SoilIcon = soilVerdict.Icon;
  const soilBannerCls =
    tabularResult.healthStatus === 'Healthy'
      ? 'bg-emerald-50/90 border-emerald-300'
      : tabularResult.healthStatus === 'At Risk'
      ? 'bg-amber-50/90 border-amber-300'
      : 'bg-red-50/85 border-red-300';

  const ui = {
    cropLabel:
      language === 'kn'
        ? '1. ನಿಮ್ಮ ಎಲೆಯ ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ (15 ಬೆಳೆಗಳು)'
        : language === 'hi'
        ? '1. अपनी पत्ती की फसल चुनें (15 फसलें)'
        : '1. Choose Your Leaf Crop (15 crops)',
    cropHelp:
      language === 'kn'
        ? 'ಯಾವುದೇ ಎಲೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ತಪ್ಪಾದ ಬೆಳೆ ತೋರಿಸದಂತೆ ಇಲ್ಲಿ ಸರಿಯಾದ ಬೆಳೆ ಒತ್ತಿ'
        : language === 'hi'
        ? 'कोई भी पत्ती अपलोड करें — सही रोग देखने के लिए नीचे अपनी फसल पर टैप करें'
        : 'Tap the leaf crop you uploaded — result updates instantly for that exact crop',
    autoOption:
      language === 'kn'
        ? 'ಬೆಳೆ ಗುರುತಿಸಿ / ಕೆಳಗೆ ಆಯ್ಕೆ ಮಾಡಿ'
        : language === 'hi'
        ? 'फसल पहचानें / नीचे चुनें'
        : 'Auto-detect / Pick crop below',
    tapCropTitle:
      language === 'kn'
        ? 'ಇದು ಯಾವ ಎಲೆ? ಒಮ್ಮೆ ಒತ್ತಿ ಖಚಿತಪಡಿಸಿ:'
        : language === 'hi'
        ? 'यह किस फसल की पत्ती है? टैप करके चुनें:'
        : 'Which leaf did you upload? Tap once to get exact crop advice:',
    detectingHint:
      language === 'kn'
        ? 'ಎಲೆಯನ್ನು ಗುರುತಿಸಲು ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ...'
        : language === 'hi'
        ? 'पत्ती की पहचान की जा रही है...'
        : 'Checking crop type automatically...',
    offlineTag:
      language === 'kn'
        ? '15-ಬೆಳೆಗಳ ಅಂತರ್ನಿರ್ಮಿತ ಡೇಟಾಸೆಟ್ · ತಕ್ಷಣದ ಆಫ್‌ಲೈನ್ ಪರೀಕ್ಷೆ'
        : language === 'hi'
        ? '15-फसल बिल्ट-इन डेटासेट · तुरंत ऑफ़लाइन जाँच'
        : 'Built-in 15-Crop Dataset · Instant Offline',
    confidenceLabel: language === 'kn' ? 'ಖಚಿತತೆ' : language === 'hi' ? 'भरोसा' : 'Match',
    colorScanTitle:
      language === 'kn'
        ? 'ಈ ಎಲೆಯಲ್ಲಿ ಕಂಡ ಬಣ್ಣಗಳು'
        : language === 'hi'
        ? 'पत्ती में दिखे रंगों की जाँच'
        : 'What Our Scanner Saw on This Leaf',
    colorGreen: language === 'kn' ? 'ಹಸಿರು (ಆರೋಗ್ಯ)' : language === 'hi' ? 'हरा (स्वस्थ)' : 'Healthy Green',
    colorYellow: language === 'kn' ? 'ಹಳದಿ' : language === 'hi' ? 'पीला' : 'Yellowing',
    colorBrown: language === 'kn' ? 'ಕಂದು ಕಲೆ' : language === 'hi' ? 'भूरे दाग' : 'Brown Spots',
    colorOrange: language === 'kn' ? 'ಕಿತ್ತಳೆ ತುಕ್ಕು' : language === 'hi' ? 'नारंगी जंग' : 'Orange Rust',
    uploadBtn: language === 'kn' ? 'ಫೋಟೋ ಸೇರಿಸಿ' : language === 'hi' ? 'फोटो जोड़ें' : 'Add Photo',
    scanBtn: language === 'kn' ? 'ಈಗ ಎಲೆ ಪರೀಕ್ಷಿಸಿ' : language === 'hi' ? 'अभी पत्ती जाँचें' : 'Check Leaf Now',
    doToday: language === 'kn' ? 'ಇಂದು ಮೊದಲು ಇದನ್ನು ಮಾಡಿ' : language === 'hi' ? 'आज सबसे पहले यह करें' : 'Do This First Today',
    homeRemedy: language === 'kn' ? 'ಮನೆಯ / ನೈಸರ್ಗಿಕ ಉಪಾಯ' : language === 'hi' ? 'घरेलू / देसी उपाय' : 'Natural / Home Remedy',
    shopMedicine: language === 'kn' ? 'ಅಂಗಡಿಯಲ್ಲಿ ಕೇಳುವ ಔಷಧಿ' : language === 'hi' ? 'दुकान से लेने वाली दवा' : 'What to Ask at Medicine Shop',
    preventTitle: language === 'kn' ? 'ಮುಂದೆ ಬರದಂತೆ ತಡೆಯುವುದು ಹೇಗೆ?' : language === 'hi' ? 'दोबारा न हो, इसके लिए क्या करें?' : 'Stop It From Spreading',
    riskBreakdown: language === 'kn' ? 'ನಿಮ್ಮ ಹೊಲದ 4 ಸರಳ ಆರೋಗ್ಯ ತಪಾಸಣೆಗಳು' : language === 'hi' ? 'आपके खेत की 4 आसान सेहत जाँच' : 'Simple Risk Check for Your Field',
    soilActionTitle: language === 'kn' ? 'ಇಂದು ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಏನು ಮಾಡಬೇಕು?' : language === 'hi' ? 'आज खेत में क्या करें?' : 'What to Do Today',
    judgesToggle: language === 'kn' ? 'ತಾಂತ್ರಿಕ ನಿಖರತೆ ಕೋಷ್ಟಕ (ನ್ಯಾಯಾಧೀಶರಿಗಾಗಿ)' : language === 'hi' ? 'तकनीकी सटीकता तालिका (जजों के लिए)' : 'Show technical accuracy table (for judges)',
    waitingScan:
      language === 'kn'
        ? 'ನಿಮ್ಮ ಎಲೆಯ ಫೋಟೋವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
        : language === 'hi'
        ? 'आपकी पत्ती की फोटो जाँची जा रही है...'
        : 'Checking your leaf photo...',
  };

  return (
    <div className="space-y-6">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">{t.leafDoctorTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.leafDoctorSubtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setMode('scanner')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'scanner'
                ? 'bg-[#0D6B2E] text-white shadow-sm'
                : 'text-slate-700 hover:text-[#0F172A]'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            {t.modeScanner}
          </button>
          <button
            type="button"
            onClick={() => setMode('tabular')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'tabular'
                ? 'bg-[#0D6B2E] text-white shadow-sm'
                : 'text-slate-700 hover:text-[#0F172A]'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            {t.modeTabular}
          </button>
        </div>
      </div>

      {mode === 'tabular' ? (
        <div className="space-y-5">
          {/* Big Farmer-Friendly Soil Verdict Card */}
          <section className={`rounded-2xl border-2 p-6 sm:p-7 space-y-5 ${soilBannerCls}`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="w-14 h-14 rounded-2xl bg-white shadow-xs flex items-center justify-center shrink-0">
                  <SoilIcon
                    className={`w-7 h-7 ${
                      tabularResult.healthStatus === 'Healthy'
                        ? 'text-emerald-600'
                        : tabularResult.healthStatus === 'At Risk'
                        ? 'text-amber-600'
                        : 'text-red-600'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-600">
                    {inputs.crop} · {inputs.region}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
                    {soilVerdict.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700">{soilVerdict.desc}</p>
                </div>
              </div>

              <div className="bg-white/95 rounded-xl border border-black/5 p-4 lg:max-w-sm shrink-0">
                <div className="text-xs font-bold text-[#0F2A1D] mb-1">{ui.soilActionTitle}</div>
                <p className="text-sm text-slate-700 leading-relaxed">{soilVerdict.tip}</p>
              </div>
            </div>
          </section>

          {/* Simple Traffic-Light Risk Breakdown */}
          <section className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0F172A]">{ui.riskBreakdown}</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tabularResult.probabilities
                .filter((item) => item.label !== 'Healthy')
                .map((item) => {
                  const info = getSimpleRiskName(item.label, language);
                  const risk = getRiskWord(item.probability, false, language);
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-sm font-bold text-[#0F172A]">
                            {info.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{info.hint}</div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold whitespace-nowrap shrink-0 ${risk.cls}`}
                        >
                          {risk.text}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${risk.bar}`}
                          style={{ width: `${Math.max(10, Math.min(100, item.probability * 1.4))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>

          {/* Collapsible Technical Metrics for Judges */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowTechMetrics((v) => !v)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#0F2A1D]">{ui.judgesToggle}</span>
              {showTechMetrics ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {showTechMetrics && (
              <div className="px-6 pb-6 border-t border-slate-200/80 overflow-x-auto">
                <table className="w-full text-sm mt-3">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 text-left font-medium">Condition</th>
                      <th className="py-2.5 text-right font-medium">Precision</th>
                      <th className="py-2.5 text-right font-medium">Recall</th>
                      <th className="py-2.5 text-right font-medium">F1-Score</th>
                      <th className="py-2.5 text-right font-medium">Samples</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {tabularResult.metricsTable.map((row) => {
                      const isTop = row.condition === tabularResult.predictedClass;
                      return (
                        <tr key={row.condition} className={isTop ? 'bg-emerald-50/70 font-semibold' : ''}>
                          <td className="py-2.5 text-[#0F172A]">{row.condition}</td>
                          <td className="py-2.5 text-right font-mono">{(row.precision * 100).toFixed(1)}%</td>
                          <td className="py-2.5 text-right font-mono">{(row.recall * 100).toFixed(1)}%</td>
                          <td className="py-2.5 text-right font-mono text-emerald-800">{(row.f1Score * 100).toFixed(1)}%</td>
                          <td className="py-2.5 text-right font-mono text-slate-500">{row.support}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Always-Visible 15-Crop Selector Strip */}
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="leaf-crop-selector"
                  className="font-display text-sm font-bold text-[#0F172A] block"
                >
                  {ui.cropLabel}
                </label>
                <p className="text-xs text-slate-500 mt-0.5">{ui.cropHelp}</p>
              </div>

              <select
                id="leaf-crop-selector"
                value={selectedCropId}
                onChange={(e) => handleCropChange(e.target.value)}
                className="min-w-[240px] rounded-xl border border-emerald-700/25 bg-[#F5F8F5] px-3.5 py-2.5 text-sm font-semibold text-[#0F2A1D] focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30 cursor-pointer"
              >
                <option value="auto">{ui.autoOption}</option>
                {LEAF_CROP_DATASET.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {getCropDisplayName(crop, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/70">
              {LEAF_CROP_DATASET.map((crop) => {
                const active = crop.id === selectedCropId;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => handleCropChange(crop.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0D6B2E] text-white shadow-xs'
                        : 'bg-[#F5F8F5] text-slate-700 border border-slate-200/80 hover:bg-emerald-50 hover:text-[#0D6B2E] hover:border-emerald-300'
                    }`}
                  >
                    {getCropChipName(crop, language)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Fast Upload + One-Click Samples */}
            <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelected(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden border-2 border-dashed transition-colors cursor-pointer bg-white ${
                  dragActive
                    ? 'border-[#0D6B2E] bg-emerald-50/40'
                    : 'border-emerald-950/20 hover:border-[#0D6B2E]/60'
                }`}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={selectedCropEntry ? `Selected ${selectedCropEntry.label} leaf` : 'Uploaded crop leaf'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain bg-slate-50"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-500">
                    <Upload className="w-8 h-8 mb-2 text-[#0D6B2E]" />
                    <p className="text-sm font-medium">{t.uploadPrompt}</p>
                  </div>
                )}

                {scanning && (
                  <div className="absolute inset-0 bg-[#0F2A1D]/45 flex flex-col items-center justify-center">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#22C55E] to-transparent animate-scan-sweep" />
                    <div className="px-4 py-2 rounded-lg bg-[#0F2A1D]/92 text-white text-xs font-medium inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      {ui.waitingScan}
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelected(file);
                    e.target.value = '';
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  {ui.uploadBtn}
                </button>
                <button
                  type="button"
                  disabled={scanning || !previewUrl}
                  onClick={() =>
                    void runLocalScan(
                      previewUrl,
                      selectedCropId === 'auto' ? null : selectedCropId,
                      { clearFirst: true }
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0D6B2E] hover:bg-[#0A5424] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {scanning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ScanLine className="w-4 h-4 text-emerald-300" />
                  )}
                  {ui.scanBtn}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 text-center">{ui.offlineTag}</p>

              {/* Instant sample leaves */}
              <div className="pt-3 border-t border-slate-200/80 space-y-2">
                <p className="text-xs font-medium text-slate-600">{t.sampleLeaves}</p>
                <div className="grid grid-cols-3 gap-2">
                  {SAMPLE_LEAF_PRESETS.map((preset) => {
                    const active = selectedPresetId === preset.id && !isUploadedImage;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`group text-left rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0D6B2E] ring-2 ring-[#0D6B2E]/25'
                            : 'border-slate-200 hover:border-[#0D6B2E]/50'
                        }`}
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                          <img
                            src={preset.imageUrl}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="px-2 py-1.5 bg-white">
                          <p className="text-[11px] font-medium text-slate-800 truncate">{preset.label}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Super Simple Color-Coded Action Card */}
            <div className="lg:col-span-7 space-y-4">
              {scanError && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{scanError}</span>
                </div>
              )}

              {/* Prompt to confirm exact crop whenever crop wasn't explicitly picked */}
              {isUploadedImage && needsCropConfirm && !notALeafFlag && (
                <div className="rounded-2xl border-2 border-[#0D6B2E]/35 bg-[#EBF7EC] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#0F2A1D]">
                      <Sparkles className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                      <span className="font-display text-sm font-bold">{ui.tapCropTitle}</span>
                    </div>
                    {identifyingCrop && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0D6B2E]">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {ui.detectingHint}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {LEAF_CROP_DATASET.map((crop) => (
                      <button
                        key={crop.id}
                        type="button"
                        onClick={() => handleCropChange(crop.id)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-emerald-700/20 hover:bg-[#0D6B2E] hover:text-white text-xs font-semibold text-[#0F2A1D] transition-colors cursor-pointer"
                      >
                        {getCropChipName(crop, language)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Gentle switch suggestion if background detection noticed a different crop */}
              {suggestedCropId && suggestedCropId !== selectedCropId && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                  <span>
                    This photo looks like{' '}
                    <strong>{findCropEntry(suggestedCropId).label}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCropChange(suggestedCropId)}
                    className="px-3 py-1 rounded-lg bg-[#0D6B2E] text-white font-semibold hover:bg-[#0A5424] cursor-pointer"
                  >
                    Switch to {findCropEntry(suggestedCropId).shortName}
                  </button>
                </div>
              )}

              {scanning && !leafResult ? (
                <div className="glass-panel rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#0D6B2E]" />
                  <p className="font-display text-base font-bold text-[#0F172A]">{ui.waitingScan}</p>
                </div>
              ) : (
                <>
                  {/* Big Answer Banner */}
                  <div className={`rounded-2xl border-2 p-6 space-y-4 ${verdictTheme.box}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0">
                          <VerdictIcon className={`w-6 h-6 ${verdictTheme.iconCls}`} />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-slate-600 flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#0F2A1D]">{activeResult.cropDetected}</span>
                            <span className="text-slate-300">•</span>
                            <span className="font-semibold text-[#0D6B2E]">
                              {ui.confidenceLabel}: {activeResult.confidence}%
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-bold text-[#0F172A] leading-tight mt-0.5">
                            {activeResult.diseaseLabel}
                          </h3>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <VoiceReaderButton
                          id="leaf-doctor-verdict"
                          text={[
                            activeResult.cropDetected,
                            activeResult.diseaseLabel,
                            activeResult.summary,
                            `${ui.doToday}: ${doFirstStep}`,
                            activeResult.organicTreatment.length
                              ? `${ui.homeRemedy}: ${activeResult.organicTreatment.join('. ')}`
                              : '',
                            activeResult.chemicalTreatment.length
                              ? `${ui.shopMedicine}: ${activeResult.chemicalTreatment.join('. ')}`
                              : '',
                          ]
                            .filter(Boolean)
                            .join('. ')}
                          language={language}
                        />
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${verdictTheme.pill}`}>
                          {verdictTheme.statusText}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                      {activeResult.summary}
                    </p>

                    {/* Big Single "Do This First" box */}
                    <div className="bg-white/95 rounded-xl border border-black/5 p-4">
                      <div className="text-xs font-bold text-[#0F2A1D] mb-1">{ui.doToday}</div>
                      <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                        {doFirstStep}
                      </p>
                    </div>
                  </div>

                  {/* Real Pixel Color Breakdown Meter */}
                  {activeResult.pixelStats && !notALeafFlag && (
                    <div className="glass-panel rounded-2xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold text-[#0F2A1D]">
                          {ui.colorScanTitle}
                        </h4>
                        <span className="text-[11px] font-medium text-slate-500">
                          {ui.offlineTag}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                        {[
                          { label: ui.colorGreen, value: activeResult.pixelStats.greenPct, bar: 'bg-emerald-500', text: 'text-emerald-800' },
                          { label: ui.colorYellow, value: activeResult.pixelStats.yellowPct, bar: 'bg-amber-400', text: 'text-amber-800' },
                          { label: ui.colorBrown, value: activeResult.pixelStats.brownPct, bar: 'bg-amber-800', text: 'text-amber-900' },
                          { label: ui.colorOrange, value: activeResult.pixelStats.orangePct, bar: 'bg-orange-500', text: 'text-orange-800' },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-xl bg-[#F5F8F5] border border-slate-200/70 p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px]">
                              <span className="text-slate-600 font-medium truncate">{stat.label}</span>
                              <span className={`font-bold ${stat.text}`}>{stat.value}%</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${stat.bar}`}
                                style={{ width: `${Math.max(stat.value > 0 ? 4 : 0, Math.min(100, stat.value))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Two Crystal-Clear Treatment Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-panel rounded-2xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <Sprout className="w-5 h-5 shrink-0" />
                        <h4 className="font-display text-sm font-bold">{ui.homeRemedy}</h4>
                      </div>
                      <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                        {activeResult.organicTreatment.map((step, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="glass-panel rounded-2xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-amber-800">
                        <ShoppingBag className="w-5 h-5 shrink-0" />
                        <h4 className="font-display text-sm font-bold">{ui.shopMedicine}</h4>
                      </div>
                      <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                        {activeResult.chemicalTreatment.map((step, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-amber-600 font-bold">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Simple Prevention Strip */}
                  {activeResult.prevention.length > 0 && (
                    <div className="glass-panel rounded-2xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[#0F2A1D]">
                        <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600" />
                        <h4 className="font-display text-sm font-bold">{ui.preventTitle}</h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                        {activeResult.prevention.map((tip, i) => (
                          <div key={i} className="flex items-start gap-2 leading-relaxed">
                            <Leaf className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
