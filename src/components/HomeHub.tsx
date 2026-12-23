import {
  Activity,
  ArrowRight,
  Calculator,
  ChevronDown,
  CloudRain,
  CloudSun,
  Compass,
  Crosshair,
  Droplets,
  Headset,
  Leaf,
  Loader2,
  MapPin,
  MessageSquare,
  RotateCw,
  ScanLine,
  Sprout,
  Sun,
  Tractor,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  ClusterId,
  ClusterProfile,
  CropType,
  FarmInputs,
  Language,
  LiveLocation,
  LiveWeatherInfo,
  NavTab,
  YieldPrediction,
} from '../types/agri';
import { formatCropLabel, HOME_CARD_IMAGES, MAIN_CROPS } from '../data/agriData';
import {
  formatINR,
  MANDI_RATES,
  MARKETPLACE_CARD_IMAGES,
} from '../data/marketplaceData';
import type { Translations } from '../data/i18n';

interface HomeHubProps {
  inputs: FarmInputs;
  onChangeInputs: (next: FarmInputs) => void;
  prediction: YieldPrediction;
  cluster: ClusterProfile;
  language: Language;
  t: Translations;
  rentCount: number;
  buySellCount: number;
  labourCount: number;
  communityCount: number;
  onNavigate: (tab: NavTab) => void;
  onOpenChat: () => void;
  onLoadNextDemo: () => void;
  liveWeather: LiveWeatherInfo | null;
  liveLocation: LiveLocation;
  weatherLoading: boolean;
  onOpenLocationPicker: () => void;
  onRefreshWeather: () => void;
}

const FRIENDLY_ZONE_SHORT: Record<ClusterId, Record<Language, string>> = {
  'optimal-monsoon': { en: 'Balanced', kn: 'ಸಮತೋಲಿತ', hi: 'संतुलित' },
  'high-moisture-fertile': { en: 'Wet & Rich', kn: 'ತೇವ ಭೂಮಿ', hi: 'गीली जमीन' },
  'arid-low-nitrogen': { en: 'Dry Soil', kn: 'ಒಣ ಮಣ್ಣು', hi: 'सूखी मिट्टी' },
  'high-heat-stress': { en: 'Hot Land', kn: 'ಬಿಸಿ ಭೂಮಿ', hi: 'गर्म जमीन' },
};

interface FeatureCardItem {
  id: string;
  title: string;
  desc: string;
  badge: string | null;
  image: string;
  alt: string;
  Icon: typeof Sprout;
  onClick: () => void;
}

function FeatureCardGrid({ cards, ariaLabel }: { cards: FeatureCardItem[]; ariaLabel: string }) {
  return (
    <div aria-label={ariaLabel} className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
      {cards.map((card) => {
        const Icon = card.Icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className="farmer-feature-card rounded-2xl overflow-hidden text-left flex flex-col cursor-pointer group h-full"
          >
            <div className="relative h-[108px] sm:h-[136px] lg:h-[146px] w-full bg-white overflow-hidden shrink-0">
              <img
                src={card.image}
                alt={card.alt}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="card-photo-fade absolute inset-0" aria-hidden="true" />

              <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-emerald-900/10 flex items-center justify-center text-[#0D6B2E] shadow-xs">
                <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </div>

              {card.badge && (
                <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2.5 py-0.5 rounded-full bg-white/95 border border-emerald-900/10 text-[11px] sm:text-xs font-extrabold text-[#0D6B2E] tabular-nums shadow-xs">
                  {card.badge}
                </div>
              )}
            </div>

            <div className="p-3.5 sm:p-4 pt-2 flex-1 flex flex-col justify-between gap-2">
              <div>
                <h2 className="font-display text-[15px] sm:text-lg font-bold text-[#0F172A] leading-tight">
                  {card.title}
                </h2>
                <p className="text-[11px] sm:text-[13px] text-slate-600 mt-1 leading-snug line-clamp-2">
                  {card.desc}
                </p>
              </div>

              <div className="flex items-center justify-end text-[#0F172A] group-hover:text-[#0D6B2E] transition-colors">
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function HomeHub({
  inputs,
  onChangeInputs,
  prediction,
  cluster,
  language,
  t,
  rentCount,
  buySellCount,
  labourCount,
  communityCount,
  onNavigate,
  onOpenChat,
  onLoadNextDemo,
  liveWeather,
  liveLocation,
  weatherLoading,
  onOpenLocationPicker,
  onRefreshWeather,
}: HomeHubProps) {
  const quintalsPerAcre = (prediction.predictedYield * 4.047).toFixed(1);
  const zoneShort = FRIENDLY_ZONE_SHORT[cluster.id]?.[language] ?? cluster.shortName;

  const displayTemp = liveWeather ? liveWeather.temperature : inputs.temperature;
  const displayRainChance = liveWeather ? liveWeather.rainChancePct : Math.min(95, Math.round(inputs.rainfall / 2.8));
  const isRainy = liveWeather ? liveWeather.rainChancePct >= 50 || liveWeather.rainNowMm > 0 : inputs.rainfall > 180;
  const isHot = displayTemp > 32;
  const WeatherIcon = isRainy ? CloudRain : isHot ? Sun : CloudSun;
  const weatherLabel = liveWeather
    ? liveWeather.conditionLabel
    : isRainy
    ? language === 'kn' ? 'ಮಳೆ ವಾತಾವರಣ' : language === 'hi' ? 'बारिश मौसम' : 'Drizzle / Wet'
    : isHot
    ? language === 'kn' ? 'ಬಿಸಿಲು ಹೆಚ್ಚು' : language === 'hi' ? 'तेज़ गर्मी' : 'Sunny & Hot'
    : language === 'kn' ? 'ಹಿತವಾದ ಹವಾಮಾನ' : language === 'hi' ? 'सुहाना मौसम' : 'Clear & Mild';

  const cropLabelDisplay = formatCropLabel(inputs.crop, language);
  const matchingRate =
    MANDI_RATES.find((m) => m.commodity.toLowerCase() === inputs.crop.toLowerCase()) ??
    MANDI_RATES[0];

  const quickBannerTip = (() => {
    if (isRainy) {
      return language === 'kn'
        ? `ಮಳೆ ಸಾಧ್ಯತೆ (${displayRainChance}%) — ಇಂದು ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ.`
        : language === 'hi'
        ? `बारिश की संभावना (${displayRainChance}%) — आज छिड़काव रोक दें।`
        : `Rain possible (${displayRainChance}% chance) — delay spraying today.`;
    }
    if (isHot) {
      return language === 'kn'
        ? `ಬಿಸಿಲು ಹೆಚ್ಚು (${displayTemp}°C) — ಸಂಜೆ 5 ಗಂಟೆಯ ನಂತರ ನೀರು ಹಾಯಿಸಿ.`
        : language === 'hi'
        ? `गर्मी ज़्यादा (${displayTemp}°C) — शाम 5 बजे के बाद पानी दें।`
        : `Warm day (${displayTemp}°C) — water your ${inputs.crop} crop after 5 PM.`;
    }
    return language === 'kn'
      ? `ನಿಮ್ಮ ${inputs.crop} ಬೆಳೆ ಆರೋಗ್ಯವಾಗಿದೆ. ಎಕರೆಗೆ ~${quintalsPerAcre} ಕ್ವಿಂಟಾಲ್ ನಿರೀಕ್ಷಿಸಿ.`
      : language === 'hi'
      ? `आपकी ${inputs.crop} फसल अच्छी है। करीब ${quintalsPerAcre} क्विंटल/एकड़ उपज।`
      : `Your ${cropLabelDisplay} field looks ${prediction.healthStatus === 'Healthy' ? 'healthy' : 'ready for care'} — expect about ${quintalsPerAcre} q/acre.`;
  })();

  // PRIORITY 1: 6 Full-Size Smart Farm AI Tool Cards FIRST
  const smartAiCards: FeatureCardItem[] = [
    {
      id: 'advisory',
      title: language === 'kn' ? 'ಹೊಲದ ತಪಾಸಣೆ' : language === 'hi' ? 'खेत जाँच' : 'Farm Check',
      desc:
        language === 'kn'
          ? 'ಮಣ್ಣು, ಮಳೆ ಆಯ್ಕೆ ಮಾಡಿ ಇಳುವರಿ ಅಂದಾಜು ನೋಡಿ'
          : language === 'hi'
          ? 'मिट्टी व बारिश चुनें और पैदावार का अंदाज़ा देखें'
          : 'Soil, rain choices & harvest estimate',
      badge: `${quintalsPerAcre} q/ac`,
      image: HOME_CARD_IMAGES.farmCheck,
      alt: 'Smiling farmer inspecting green paddy field',
      Icon: Sprout,
      onClick: () => onNavigate('advisory'),
    },
    {
      id: 'leaf-doctor',
      title: language === 'kn' ? 'ಎಲೆ ವೈದ್ಯ' : language === 'hi' ? 'पत्ती डॉक्टर' : 'Leaf Check',
      desc:
        language === 'kn'
          ? 'ಎಲೆಯ ಫೋಟೋ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ರೋಗ ಪತ್ತೆ ಮಾಡಿ'
          : language === 'hi'
          ? 'पत्ती की फोटो से रोग पहचानें और उपाय पाएँ'
          : 'Scan leaf photo for disease & remedies',
      badge: 'Photo AI',
      image: HOME_CARD_IMAGES.leafDoctor,
      alt: 'Farmer scanning green crop leaf with phone',
      Icon: ScanLine,
      onClick: () => onNavigate('leaf-doctor'),
    },
    {
      id: 'clusters',
      title: language === 'kn' ? 'ಹೊಲದ ವಿಧ' : language === 'hi' ? 'ज़मीन का प्रकार' : 'Farm Type',
      desc:
        language === 'kn'
          ? 'ನಿಮ್ಮ ಭೂಮಿಗೆ ಯಾವ ಬೆಳೆ ಉತ್ತಮ ಎಂದು ತಿಳಿಯಿರಿ'
          : language === 'hi'
          ? 'अपनी ज़मीन के लिए सबसे अच्छी फसलें देखें'
          : 'Best crops suited for your land zone',
      badge: zoneShort,
      image: HOME_CARD_IMAGES.farmType,
      alt: 'Sunny green farmland fields and soil zones',
      Icon: Compass,
      onClick: () => onNavigate('clusters'),
    },
    {
      id: 'ask-ai',
      title: language === 'kn' ? 'AI ಸಹಾಯಕ' : language === 'hi' ? 'AI सहायक' : 'Ask AI Helper',
      desc:
        language === 'kn'
          ? 'ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಕೇಳಿ'
          : language === 'hi'
          ? 'हिंदी, कन्नड़ या अंग्रेज़ी में तुरंत जवाब पाएँ'
          : 'Instant answers grounded in your farm data',
      badge: 'Free AI',
      image: HOME_CARD_IMAGES.askExpert,
      alt: 'Happy farmer chatting on smartphone in field',
      Icon: MessageSquare,
      onClick: onOpenChat,
    },
    {
      id: 'soil-tips',
      title: language === 'kn' ? 'ಮಣ್ಣು & ಸಲಹೆ' : language === 'hi' ? 'मिट्टी व सलाह' : 'Soil & Tips',
      desc:
        language === 'kn'
          ? 'ನೀರಾವರಿ, ಗೊಬ್ಬರ ಮತ್ತು ಕೀಟ ತಡೆ ಸರಳ ಹಂತಗಳು'
          : language === 'hi'
          ? 'सिंचाई, खाद और कीट बचाव के आसान कदम'
          : 'Watering, compost & pest safety plan',
      badge: prediction.healthStatus === 'Healthy' ? t.healthy : t.atRisk,
      image: HOME_CARD_IMAGES.soilTips,
      alt: 'Fresh green seedling growing in rich soil',
      Icon: Droplets,
      onClick: () => onNavigate('advisory'),
    },
    {
      id: 'metrics',
      title: language === 'kn' ? 'ನಿಖರತೆ ವರದಿ' : language === 'hi' ? 'सटीकता रिपोर्ट' : 'Accuracy',
      desc:
        language === 'kn'
          ? 'ಇಳುವರಿ ಮತ್ತು ರೋಗ ಪತ್ತೆ ಮಾದರಿಯ ನಿಖರತೆ ವಿವರ'
          : language === 'hi'
          ? 'पैदावार और रोग पहचान मॉडल की सटीकता देखें'
          : 'Harvest & health model accuracy lab',
      badge: '94.4%',
      image: HOME_CARD_IMAGES.accuracy,
      alt: 'Golden wheat and rice harvest sacks',
      Icon: Activity,
      onClick: () => onNavigate('metrics'),
    },
  ];

  // EXTRA FEATURES BELOW — 100% SAME CARD SIZE & LAYOUT
  const extraServiceCards: FeatureCardItem[] = [
    {
      id: 'rent',
      title: language === 'kn' ? 'ಬಾಡಿಗೆ' : language === 'hi' ? 'किराए पर लें' : 'Rent',
      desc:
        language === 'kn'
          ? 'ಟ್ರ್ಯಾಕ್ಟರ್, ಹಾರ್ವೆಸ್ಟರ್, ಬೋರ್‌ವೆಲ್ ಸೇವೆಗಳು'
          : language === 'hi'
          ? 'ट्रैक्टर, हार्वेस्टर, बोरवेल सेवाएँ व और'
          : 'Tractors, harvesters, borewell services & more',
      badge: `${rentCount}`,
      image: MARKETPLACE_CARD_IMAGES.rent,
      alt: 'Green tractor ready for farm rental',
      Icon: Tractor,
      onClick: () => onNavigate('rent'),
    },
    {
      id: 'buy-sell',
      title: language === 'kn' ? 'ಕೊಳ್ಳಿ & ಮಾರಿ' : language === 'hi' ? 'खरीदें और बेचें' : 'Buy & Sell',
      desc:
        language === 'kn'
          ? 'ಬೀಜ, ಬೆಳೆ, ಜಾನುವಾರು ಮತ್ತು ಕೃಷಿ ಸಾಮಗ್ರಿಗಳು'
          : language === 'hi'
          ? 'बीज, खाद, पशुधन और खेती उत्पाद'
          : 'Tractors, seeds, cattle & agri products',
      badge: `${buySellCount}`,
      image: MARKETPLACE_CARD_IMAGES.buySell,
      alt: 'Grain sacks and fresh farm vegetables',
      Icon: Leaf,
      onClick: () => onNavigate('buy-sell'),
    },
    {
      id: 'labour',
      title: language === 'kn' ? 'ಕೂಲಿ & ಸೇವೆ' : language === 'hi' ? 'मज़दूर व सेवाएँ' : 'Labour & Services',
      desc:
        language === 'kn'
          ? 'ಕೃಷಿ ಕಾರ್ಮಿಕರು, ಯಂತ್ರ ಚಾಲಕರು ಮತ್ತು ತಂಡಗಳು'
          : language === 'hi'
          ? 'खेत मज़दूर, मशीन ऑपरेटर व सेवाएँ'
          : 'Farm workers, machine operators & more',
      badge: `${labourCount}`,
      image: MARKETPLACE_CARD_IMAGES.labour,
      alt: 'Indian farm worker tending green crops',
      Icon: Users,
      onClick: () => onNavigate('labour'),
    },
    {
      id: 'experts',
      title: language === 'kn' ? 'ಕೃಷಿ ತಜ್ಞರು' : language === 'hi' ? 'कृषि विशेषज्ञ' : 'Agri Expert',
      desc:
        language === 'kn'
          ? 'ಕೃಷಿ ತಜ್ಞರೊಂದಿಗೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ'
          : language === 'hi'
          ? 'खेती विशेषज्ञ से सीधी बात करें'
          : 'Talk to a human farming expert',
      badge: null,
      image: HOME_CARD_IMAGES.askExpert,
      alt: 'Smiling farmer speaking to expert on smartphone',
      Icon: Headset,
      onClick: () => onNavigate('experts'),
    },
    {
      id: 'community',
      title: language === 'kn' ? 'ಸಮುದಾಯ' : language === 'hi' ? 'समुदाय' : 'Community',
      desc:
        language === 'kn'
          ? 'ರೈತರ ಗುಂಪಿಗೆ ಸೇರಿ ಚರ್ಚಿಸಿ'
          : language === 'hi'
          ? 'किसान समुदाय से जुड़ें और चर्चा करें'
          : 'Join farmer communities and discuss',
      badge: `${communityCount}`,
      image: MARKETPLACE_CARD_IMAGES.community,
      alt: 'Group of Indian farmers discussing in a green field',
      Icon: Users,
      onClick: () => onNavigate('community'),
    },
    {
      id: 'market',
      title: language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆ' : language === 'hi' ? 'मंडी भाव' : 'Market Rates',
      desc:
        language === 'kn'
          ? `${matchingRate.market}: ${formatINR(matchingRate.modalPrice)}/ಕ್ವಿಂಟಾಲ್`
          : language === 'hi'
          ? `${matchingRate.market}: ${formatINR(matchingRate.modalPrice)}/क्विंटल`
          : `Check latest prices · ${matchingRate.state}`,
      badge: formatINR(matchingRate.modalPrice),
      image: MARKETPLACE_CARD_IMAGES.market,
      alt: 'Golden wheat and grain sacks at Indian mandi',
      Icon: TrendingUp,
      onClick: () => onNavigate('market'),
    },
    {
      id: 'calculator',
      title: language === 'kn' ? 'ರೈತ ಕ್ಯಾಲ್ಕುಲೇಟರ್' : language === 'hi' ? 'किसान कैलकुलेटर' : 'Farmer Calculator',
      desc:
        language === 'kn'
          ? 'ಟ್ರ್ಯಾಕ್ಟರ್, ಖರ್ಚು, ಬೆಳೆ ಲಾಭ, ಬಡ್ಡಿ, EMI, SIP, ಖಾತಾ'
          : language === 'hi'
          ? 'ट्रैक्टर, खर्च, फसल लाभ, ब्याज, EMI, SIP, खाता'
          : 'Tractor area, expenses, crop profit, EMI, SIP & book',
      badge: '8 Tools',
      image: '/src/assets/images/farm_aerial_banner_1797998356162.jpg',
      alt: 'Aerial farmland plots for area and expense calculations',
      Icon: Calculator,
      onClick: () => onNavigate('calculator'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Live Location & 15 Main Crop Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="inline-flex items-center gap-1.5 py-1 pr-2 rounded-full text-[15px] sm:text-base font-bold text-[#0F172A] hover:text-[#0D6B2E] transition-colors cursor-pointer min-w-0 max-w-[235px] sm:max-w-[340px]"
          >
            {liveLocation.isLiveGps ? (
              <Crosshair className="w-4 h-4 text-[#0D6B2E] shrink-0" />
            ) : (
              <MapPin className="w-4 h-4 text-[#0D6B2E] shrink-0" />
            )}
            <span className="truncate">{liveLocation.name}</span>
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          </button>

          <div className="relative inline-flex items-center bg-white border border-emerald-900/12 rounded-full px-3 py-1 shadow-2xs">
            <select
              aria-label="Select main crop"
              value={inputs.crop}
              onChange={(e) => onChangeInputs({ ...inputs, crop: e.target.value as CropType })}
              className="appearance-none bg-transparent pr-5 text-xs font-semibold text-[#0D6B2E] focus:outline-none cursor-pointer max-w-[165px] sm:max-w-none truncate"
            >
              {MAIN_CROPS.map((c) => (
                <option key={c.value} value={c.value}>
                  {formatCropLabel(c.value, language)}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#0D6B2E] pointer-events-none -ml-4 shrink-0" />
          </div>
        </div>

        <button
          type="button"
          onClick={onLoadNextDemo}
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6B2E] bg-white hover:bg-[#EBF7EC] border border-emerald-900/12 rounded-full px-3 py-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{t.loadDemo}</span>
        </button>
      </div>

      {/* Soft-Mint Live Weather & Harvest Summary Card */}
      <section
        aria-label="Weather and field advice"
        className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] px-4 py-4 sm:px-6 sm:py-5 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/85 flex items-center justify-center shrink-0 shadow-2xs">
              <WeatherIcon className={`w-7 h-7 sm:w-8 sm:h-8 ${isRainy ? 'text-sky-600' : 'text-amber-500'}`} />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-0.5">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tabular-nums leading-none">
                  {Math.round(displayTemp)}
                </span>
                <span className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">°C</span>
              </div>
              <div className="text-xs font-medium text-slate-700 mt-1 truncate">
                {weatherLabel}
                {liveWeather && (
                  <span className="text-slate-500 ml-1.5 tabular-nums">
                    ↑{liveWeather.tempMax}° ↓{liveWeather.tempMin}°
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 sm:gap-7 shrink-0">
            <div className="text-center">
              <div className="text-[11px] sm:text-xs text-slate-600">
                {language === 'kn' ? 'ಮಳೆ' : language === 'hi' ? 'बारिश' : 'Rain'}
              </div>
              <div className="text-sm sm:text-base font-bold text-[#0F172A] tabular-nums">
                {displayRainChance}%
              </div>
            </div>

            <div className="text-center hidden sm:block">
              <div className="text-[11px] sm:text-xs text-slate-600">
                {language === 'kn' ? 'ಗಾಳಿ' : language === 'hi' ? 'हवा' : 'Wind'}
              </div>
              <div className="text-sm sm:text-base font-bold text-[#0F172A] tabular-nums">
                {liveWeather ? `${liveWeather.windKmh} km/h` : `${inputs.humidity}%`}
              </div>
            </div>

            <button
              type="button"
              onClick={onRefreshWeather}
              aria-label="Refresh live weather"
              className="p-2 rounded-full bg-white/75 hover:bg-white text-[#0D6B2E] transition-colors cursor-pointer hidden md:inline-flex"
            >
              {weatherLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCw className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('advisory')}
              className="text-xs sm:text-sm font-semibold text-[#0D6B2E] hover:text-[#0A5424] whitespace-nowrap cursor-pointer inline-flex items-center gap-1"
            >
              <span>{language === 'kn' ? 'ಹೆಚ್ಚು ನೋಡಿ' : language === 'hi' ? 'और देखें' : 'Show more'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#CDE7D0]/85">
          <p className="text-xs sm:text-sm font-medium text-[#143D22]">
            {quickBannerTip}
          </p>
          {liveWeather && (
            <span className="text-[11px] font-semibold text-[#0D6B2E] whitespace-nowrap">
              {liveLocation.isLiveGps ? 'Live GPS' : 'Live'} · {liveWeather.updatedAt}
            </span>
          )}
        </div>
      </section>

      {/* SECTION 1 (FIRST & PRIORITY): Smart Farm AI Tools — full-size cards */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
            {language === 'kn' ? 'ಸ್ಮಾರ್ಟ್ AI ಕೃಷಿ ಸಾಧನಗಳು' : language === 'hi' ? 'स्मार्ट AI खेती टूल्स' : 'Smart Farm AI Tools'}
          </h3>
          <span className="text-xs text-slate-500">
            {inputs.crop} · {zoneShort}
          </span>
        </div>
        <FeatureCardGrid cards={smartAiCards} ariaLabel="Smart Farm AI Tools" />
      </section>

      {/* SECTION 2 (BELOW): Extra Farm Services — exact same card size */}
      <section className="space-y-3 pt-1">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
            {language === 'kn' ? 'ಹೆಚ್ಚುವರಿ ಕೃಷಿ ಸೇವೆಗಳು' : language === 'hi' ? 'अतिरिक्त खेती सेवाएँ' : 'More Farm Services'}
          </h3>
          <span className="text-xs text-slate-500">
            {language === 'kn' ? 'ಬಾಡಿಗೆ, ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಸಮುದಾಯ' : language === 'hi' ? 'किराया, मंडी और समुदाय' : 'Rent, Market & Community'}
          </span>
        </div>
        <FeatureCardGrid cards={extraServiceCards} ariaLabel="More Farm Services" />
      </section>
    </div>
  );
}
