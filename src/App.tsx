import { useEffect, useMemo, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Activity,
  ArrowLeft,
  Bell,
  Calculator,
  Compass,
  Headset,
  Home,
  LayoutDashboard,
  Menu,
  Printer,
  RotateCw,
  ScanLine,
  ShoppingBag,
  Sprout,
  Tractor,
  TrendingUp,
  User,
  Users,
  Waypoints,
  X,
} from 'lucide-react';
import type {
  FarmInputs,
  Language,
  LeafScanResult,
  LiveLocation,
  LiveWeatherInfo,
  NavTab,
} from './types/agri';
import { CLUSTER_PROFILES, DEMO_PROFILES, REGIONS } from './data/agriData';
import {
  INITIAL_COMMUNITY_POSTS,
  INITIAL_LABOUR_LISTINGS,
  INITIAL_MARKET_LISTINGS,
  INITIAL_RENTALS,
  loadStored,
  saveStored,
  STORAGE_KEYS,
  type AppNotification,
  type CommunityPost,
  type LabourListing,
  type MarketListing,
  type RentalListing,
  type UserBooking,
} from './data/marketplaceData';
import { I18N, buildLocalizedAdvisory } from './data/i18n';
import {
  assignClusterLocal,
  classifyConditionLocal,
  predictYieldLocal,
} from './services/mlApi';
import { HomeHub } from './components/HomeHub';
import { AdvisoryHub } from './components/AdvisoryHub';
import { LeafDoctor } from './components/LeafDoctor';
import { FieldProfiles } from './components/FieldProfiles';
import { ModelMetricsLab } from './components/ModelMetricsLab';
import { RentPage } from './components/RentPage';
import { BuySellPage } from './components/BuySellPage';
import { LabourPage } from './components/LabourPage';
import { AgriExpertPage } from './components/AgriExpertPage';
import { CommunityPage } from './components/CommunityPage';
import { MarketRatesPage } from './components/MarketRatesPage';
import { FarmerCalculatorPage } from './components/FarmerCalculatorPage';
import { MyAdsPage } from './components/MyAdsPage';
import { ChatDrawer } from './components/ChatDrawer';
import { RoadmapModal } from './components/RoadmapModal';
import { PrintableReport } from './components/PrintableReport';
import { LocationPickerModal } from './components/LocationPickerModal';
import { fetchLiveWeather } from './services/weatherApi';

const DEFAULT_DEMO_INDEX = 0;
const LOCATION_STORAGE_KEY = 'kisanmitra_live_location_v1';

const DEFAULT_LOCATION: LiveLocation = {
  name: REGIONS[0].name,
  latitude: REGIONS[0].latitude,
  longitude: REGIONS[0].longitude,
  isLiveGps: false,
};

function SproutBotIcon() {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
      <path d="M20 11C20 7.5 16.8 5 13.5 5.2C13.5 8.5 16.5 11.2 20 11Z" fill="#FFFFFF" />
      <path d="M20 11C20 7.5 23.2 5 26.5 5.2C26.5 8.5 23.5 11.2 20 11Z" fill="#FFFFFF" />
      <path d="M20 10.5V14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M11 14H29C31.8 14 34 16.2 34 19V26.5C34 29.3 31.8 31.5 29 31.5H19L13 35.5V31.5H11C8.2 31.5 6 29.3 6 26.5V19C6 16.2 8.2 14 11 14Z"
        fill="#FFFFFF"
        stroke="#0D6B2E"
        strokeWidth="1.6"
      />
      <circle cx="15" cy="22" r="2" fill="#0D6B2E" />
      <circle cx="25" cy="22" r="2" fill="#0D6B2E" />
      <path
        d="M15.5 26C16.8 27.6 23.2 27.6 24.5 26"
        stroke="#0D6B2E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-weather',
    title: 'Weather & Spray Alert',
    body: 'Check rain moisture before spraying medicine on your crop today.',
    time: 'Today',
    read: false,
    targetTab: 'advisory',
  },
  {
    id: 'notif-market',
    title: 'Tomato prices up at Kolar APMC',
    body: 'Modal price increased by ₹180/qtl today. Tap to view live mandi rates.',
    time: '2 hrs ago',
    read: false,
    targetTab: 'market',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [demoIndex, setDemoIndex] = useState<number>(DEFAULT_DEMO_INDEX);
  const [inputs, setInputs] = useState<FarmInputs>(DEMO_PROFILES[DEFAULT_DEMO_INDEX].inputs);
  const [leafResult, setLeafResult] = useState<LeafScanResult | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [liveLocation, setLiveLocation] = useState<LiveLocation>(() =>
    loadStored(LOCATION_STORAGE_KEY, DEFAULT_LOCATION)
  );
  const [liveWeather, setLiveWeather] = useState<LiveWeatherInfo | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Persistent marketplace, community, bookings & alerts state
  const [rentals, setRentals] = useState<RentalListing[]>(() =>
    loadStored(STORAGE_KEYS.rentals, INITIAL_RENTALS)
  );
  const [marketListings, setMarketListings] = useState<MarketListing[]>(() =>
    loadStored(STORAGE_KEYS.buySell, INITIAL_MARKET_LISTINGS)
  );
  const [workers, setWorkers] = useState<LabourListing[]>(() =>
    loadStored(STORAGE_KEYS.labour, INITIAL_LABOUR_LISTINGS)
  );
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() =>
    loadStored(STORAGE_KEYS.community, INITIAL_COMMUNITY_POSTS)
  );
  const [bookings, setBookings] = useState<UserBooking[]>(() =>
    loadStored(STORAGE_KEYS.bookings, [])
  );
  const [savedAlerts, setSavedAlerts] = useState<string[]>(() =>
    loadStored(STORAGE_KEYS.alerts, ['mr-3'])
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadStored(STORAGE_KEYS.notifications, DEFAULT_NOTIFICATIONS)
  );

  useEffect(() => saveStored(STORAGE_KEYS.rentals, rentals), [rentals]);
  useEffect(() => saveStored(STORAGE_KEYS.buySell, marketListings), [marketListings]);
  useEffect(() => saveStored(STORAGE_KEYS.labour, workers), [workers]);
  useEffect(() => saveStored(STORAGE_KEYS.community, communityPosts), [communityPosts]);
  useEffect(() => saveStored(STORAGE_KEYS.bookings, bookings), [bookings]);
  useEffect(() => saveStored(STORAGE_KEYS.alerts, savedAlerts), [savedAlerts]);
  useEffect(() => saveStored(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => saveStored(LOCATION_STORAGE_KEY, liveLocation), [liveLocation]);

  // Sync live location name into farm inputs
  useEffect(() => {
    setInputs((prev) =>
      prev.region === liveLocation.name ? prev : { ...prev, region: liveLocation.name }
    );
  }, [liveLocation.name]);

  const refreshLiveWeather = async (loc: LiveLocation) => {
    setWeatherLoading(true);
    try {
      const info = await fetchLiveWeather(loc);
      if (info) {
        setLiveWeather(info);
        setInputs((prev) => ({
          ...prev,
          region: loc.name,
          temperature: Math.round(info.temperature * 10) / 10,
          humidity: info.humidity,
        }));
      }
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    void refreshLiveWeather(liveLocation);
  }, [liveLocation.latitude, liveLocation.longitude, liveLocation.name]);

  const handleSelectLiveLocation = (loc: LiveLocation) => {
    setLiveLocation(loc);
    setInputs((prev) => ({ ...prev, region: loc.name }));
    pushNotification(
      loc.isLiveGps ? 'Live GPS location connected' : 'Location updated',
      `Weather & farm advice synced to ${loc.name}.`,
      'home'
    );
  };

  const t = I18N[language];

  const baselineYield = useMemo(
    () => predictYieldLocal(DEMO_PROFILES[demoIndex].inputs).predictedYield,
    [demoIndex]
  );

  const prediction = useMemo(() => predictYieldLocal(inputs), [inputs]);
  const tabularResult = useMemo(() => classifyConditionLocal(inputs), [inputs]);
  const assignedClusterId = useMemo(() => assignClusterLocal(inputs), [inputs]);
  const assignedCluster = useMemo(
    () => CLUSTER_PROFILES.find((c) => c.id === assignedClusterId) ?? CLUSTER_PROFILES[1],
    [assignedClusterId]
  );
  const advisory = useMemo(() => buildLocalizedAdvisory(inputs, language), [inputs, language]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const pushNotification = (title: string, body: string, targetTab?: string) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title,
        body,
        time: 'Just now',
        read: false,
        targetTab,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const handleLoadNextDemo = () => {
    const nextIdx = (demoIndex + 1) % DEMO_PROFILES.length;
    setDemoIndex(nextIdx);
    setInputs(DEMO_PROFILES[nextIdx].inputs);
  };

  const handleReset = () => {
    setInputs(DEMO_PROFILES[demoIndex].inputs);
  };

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    setMenuOpen(false);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateBooking = (booking: UserBooking) => {
    setBookings((prev) => [booking, ...prev]);
    pushNotification(
      booking.kind === 'expert' ? 'Expert callback confirmed' : 'New booking request sent',
      `${booking.title} (${booking.date})`,
      'my-ads'
    );
  };

  const handleToggleAlert = (
    rateId: string,
    commodity: string,
    market: string,
    modalPrice: number
  ) => {
    const exists = savedAlerts.includes(rateId);
    if (exists) {
      setSavedAlerts((prev) => prev.filter((id) => id !== rateId));
    } else {
      setSavedAlerts((prev) => [...prev, rateId]);
      pushNotification(
        `Price alert saved: ${commodity}`,
        `Tracking ${market} (currently ₹${modalPrice.toLocaleString('en-IN')}/qtl).`,
        'market'
      );
    }
  };

  const handleToggleLike = (postId: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
  };

  const handleAddReply = (postId: string, author: string, text: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id !== postId
          ? p
          : {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: `rep-${Date.now()}`,
                  author,
                  location: inputs.region.split(',')[0],
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
      )
    );
  };

  const greetingText = useMemo(() => {
    const hour = new Date().getHours();
    if (language === 'kn') {
      return hour < 12 ? 'ಶುಭೋದಯ,' : hour < 17 ? 'ಶುಭ ಮಧ್ಯಾಹ್ನ,' : 'ಶುಭ ಸಂಜೆ,';
    }
    if (language === 'hi') {
      return hour < 12 ? 'सुप्रभात,' : hour < 17 ? 'नमस्ते,' : 'शुभ संध्या,';
    }
    return hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
  }, [language]);

  const homeLabel = language === 'kn' ? 'ಮುಖಪುಟ' : language === 'hi' ? 'होम' : 'Home';
  const myFarmLabel = language === 'kn' ? 'ನನ್ನ ಹೊಲ' : language === 'hi' ? 'मेरा खेत' : 'My Farm';
  const rentLabel = language === 'kn' ? 'ಬಾಡಿಗೆ' : language === 'hi' ? 'किराया' : 'Rent';
  const buySellLabel = language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ' : language === 'hi' ? 'खरीदें' : 'Buy & Sell';
  const myAdsLabel = language === 'kn' ? 'ನನ್ನ ಜಾಹೀರಾತು' : language === 'hi' ? 'मेरे विज्ञापन' : 'My Ads';
  const backHomeLabel = language === 'kn' ? 'ಮುಖಪುಟಕ್ಕೆ' : language === 'hi' ? 'होम पर लौटें' : 'Back to Home';

  const desktopNavItems: Array<{ id: NavTab; label: string }> = [
    { id: 'home', label: homeLabel },
    { id: 'rent', label: rentLabel },
    { id: 'buy-sell', label: buySellLabel },
    { id: 'advisory', label: myFarmLabel },
    { id: 'leaf-doctor', label: t.navLeafDoctor },
    { id: 'market', label: 'Rates' },
    { id: 'calculator', label: 'Calculator' },
    { id: 'my-ads', label: myAdsLabel },
  ];

  const appContent = (
    <div className="min-h-screen bg-[#F5F8F5] text-[#0F172A] flex flex-col">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm no-print">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <PrintableReport
        inputs={inputs}
        prediction={prediction}
        cluster={assignedCluster}
        advisory={advisory}
        leafResult={leafResult}
      />

      <div className="flex-1 flex flex-col no-print">
        {/* Signature Curved Rich-Green Header */}
        <header className="sticky top-0 z-30 bg-[#0D6B2E] text-white rounded-b-[26px] farm-header-shadow">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[78px] flex items-center justify-between gap-3">
            {/* Left: Farmer Avatar + Greeting / Brand */}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-3 text-left min-w-0 cursor-pointer shrink-0 group"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#0D6B2E] flex items-center justify-center shadow-sm shrink-0 transition-transform group-hover:scale-105">
                <User className="w-6 h-6" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[11px] sm:text-xs font-medium text-emerald-100/90">
                  {greetingText}
                </div>
                <div className="font-display text-base sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap">
                  {t.brand}
                </div>
              </div>
            </button>

            {/* Center: Single-line desktop navigation */}
            <nav
              className="hidden lg:flex items-center gap-0.5 bg-white/10 rounded-full p-1"
              aria-label="Main navigation"
            >
              {desktopNavItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#0D6B2E] shadow-xs'
                        : 'text-emerald-50/90 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right: Language + Bell Notifications + Menu */}
            <div className="flex items-center gap-2 shrink-0 relative">
              <div
                className="hidden md:inline-flex items-center p-0.5 bg-white/16 rounded-full"
                role="group"
                aria-label="Language selector"
              >
                {([
                  { code: 'en', label: 'EN' },
                  { code: 'kn', label: 'ಕನ್ನಡ' },
                  { code: 'hi', label: 'हिन्दी' },
                ] as const).map((langOpt) => (
                  <button
                    key={langOpt.code}
                    type="button"
                    onClick={() => setLanguage(langOpt.code)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      language === langOpt.code
                        ? 'bg-white text-[#0D6B2E] shadow-xs'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {langOpt.label}
                  </button>
                ))}
              </div>

              {/* Working Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="relative w-10 h-10 rounded-full bg-white/18 hover:bg-white/28 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-[#0F172A] text-[10px] font-extrabold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-[300px] sm:w-[340px] rounded-2xl bg-white text-[#0F172A] shadow-2xl border border-emerald-900/10 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-display font-bold text-sm">Alerts &amp; Updates</span>
                        <button
                          type="button"
                          onClick={() =>
                            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                          }
                          className="text-xs font-semibold text-[#0D6B2E] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifications((prev) =>
                                prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                              );
                              if (n.targetTab) navigateTo(n.targetTab as NavTab);
                              else setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#F5F9F5] transition-colors cursor-pointer ${
                              n.read ? 'opacity-70' : 'bg-[#EBF7EC]/45'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#0F172A]">{n.title}</span>
                              <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{n.body}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="w-10 h-10 rounded-full bg-white/18 hover:bg-white/28 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Slide-Over Quick Menu */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="fixed inset-0 bg-[#0F2A1D]/45"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-[290px] max-w-[86vw] bg-white h-full shadow-2xl flex flex-col">
              <div className="bg-[#0D6B2E] text-white px-5 py-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[#0D6B2E] flex items-center justify-center">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <span className="font-display font-bold text-base">{t.brand}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 flex-1 overflow-y-auto space-y-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 px-1">
                    Language / ಭಾಷೆ / भाषा
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5F2] rounded-xl">
                    {([
                      { code: 'en', label: 'EN' },
                      { code: 'kn', label: 'ಕನ್ನಡ' },
                      { code: 'hi', label: 'हिन्दी' },
                    ] as const).map((langOpt) => (
                      <button
                        key={langOpt.code}
                        type="button"
                        onClick={() => setLanguage(langOpt.code)}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                          language === langOpt.code
                            ? 'bg-[#0D6B2E] text-white'
                            : 'text-slate-700 hover:bg-white'
                        }`}
                      >
                        {langOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <nav className="space-y-0.5">
                  {[
                    { id: 'home' as NavTab, label: homeLabel, Icon: Home },
                    { id: 'rent' as NavTab, label: 'Rent Equipment', Icon: Tractor },
                    { id: 'buy-sell' as NavTab, label: 'Buy & Sell', Icon: ShoppingBag },
                    { id: 'labour' as NavTab, label: 'Labour & Services', Icon: Users },
                    { id: 'experts' as NavTab, label: 'Agri Expert', Icon: Headset },
                    { id: 'community' as NavTab, label: 'Community', Icon: Users },
                    { id: 'market' as NavTab, label: 'Market Rates', Icon: TrendingUp },
                    { id: 'calculator' as NavTab, label: 'Farmer Calculator', Icon: Calculator },
                    { id: 'my-ads' as NavTab, label: 'My Ads & Bookings', Icon: User },
                  ].map((item) => {
                    const Icon = item.Icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                          active ? 'bg-[#EBF7EC] text-[#0D6B2E]' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>

                <div className="pt-3 border-t border-slate-200 space-y-0.5">
                  <div className="text-[11px] font-semibold text-slate-500 px-3 pb-1">Smart Crop AI</div>
                  {[
                    { id: 'advisory' as NavTab, label: t.navAdvisory, Icon: LayoutDashboard },
                    { id: 'leaf-doctor' as NavTab, label: t.navLeafDoctor, Icon: ScanLine },
                    { id: 'clusters' as NavTab, label: t.navClusters, Icon: Waypoints },
                    { id: 'metrics' as NavTab, label: t.navMetrics, Icon: Activity },
                  ].map((item) => {
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleLoadNextDemo();
                      setMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-900/15 text-xs font-bold text-[#0D6B2E] hover:bg-[#EBF7EC] cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      window.print();
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D6B2E] text-white text-xs font-bold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setRoadmapOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#F5F8F5] text-xs font-bold text-slate-800 hover:bg-slate-200/70 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-600" />
                  {t.navRoadmap}
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-12">
          {activeTab !== 'home' && (
            <div className="mb-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D6B2E] hover:text-[#0A5424] bg-white border border-emerald-900/12 rounded-full px-3.5 py-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backHomeLabel}</span>
              </button>

              {activeTab === 'advisory' && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6B2E] bg-white border border-emerald-900/12 rounded-full px-3 py-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t.downloadReport}</span>
                </button>
              )}
            </div>
          )}

          {activeTab === 'home' && (
            <HomeHub
              inputs={inputs}
              onChangeInputs={setInputs}
              prediction={prediction}
              cluster={assignedCluster}
              language={language}
              t={t}
              rentCount={rentals.filter((r) => r.status !== 'paused').length}
              buySellCount={marketListings.filter((m) => m.status !== 'sold').length}
              labourCount={workers.filter((w) => w.status !== 'paused').length}
              communityCount={communityPosts.length}
              onNavigate={navigateTo}
              onOpenChat={() => setChatOpen(true)}
              onLoadNextDemo={handleLoadNextDemo}
              liveWeather={liveWeather}
              liveLocation={liveLocation}
              weatherLoading={weatherLoading}
              onOpenLocationPicker={() => setLocationPickerOpen(true)}
              onRefreshWeather={() => void refreshLiveWeather(liveLocation)}
            />
          )}

          {activeTab === 'rent' && (
            <RentPage
              rentals={rentals}
              region={inputs.region}
              language={language}
              onAddRental={(item) => {
                setRentals((prev) => [item, ...prev]);
                pushNotification('Machine listed on Rent', item.title, 'my-ads');
              }}
              onCreateBooking={handleCreateBooking}
            />
          )}

          {activeTab === 'buy-sell' && (
            <BuySellPage
              listings={marketListings}
              region={inputs.region}
              language={language}
              onAddListing={(item) => {
                setMarketListings((prev) => [item, ...prev]);
                pushNotification('New ad posted in Buy & Sell', item.title, 'my-ads');
              }}
              onCreateBooking={handleCreateBooking}
            />
          )}

          {activeTab === 'labour' && (
            <LabourPage
              workers={workers}
              region={inputs.region}
              language={language}
              onAddWorker={(w) => {
                setWorkers((prev) => [w, ...prev]);
                pushNotification('Service registered', `${w.name} (${w.category})`, 'my-ads');
              }}
              onCreateBooking={handleCreateBooking}
            />
          )}

          {activeTab === 'experts' && (
            <AgriExpertPage
              crop={inputs.crop}
              language={language}
              onOpenChat={() => setChatOpen(true)}
              onCreateBooking={handleCreateBooking}
            />
          )}

          {activeTab === 'community' && (
            <CommunityPage
              posts={communityPosts}
              region={inputs.region}
              defaultCrop={inputs.crop}
              language={language}
              onAddPost={(post) => setCommunityPosts((prev) => [post, ...prev])}
              onToggleLike={handleToggleLike}
              onAddReply={handleAddReply}
            />
          )}

          {activeTab === 'market' && (
            <MarketRatesPage
              savedAlerts={savedAlerts}
              language={language}
              onToggleAlert={handleToggleAlert}
            />
          )}

          {activeTab === 'calculator' && (
            <FarmerCalculatorPage
              defaultCrop={inputs.crop}
              language={language}
            />
          )}

          {activeTab === 'my-ads' && (
            <MyAdsPage
              rentals={rentals}
              listings={marketListings}
              workers={workers}
              bookings={bookings}
              communityPosts={communityPosts}
              language={language}
              onNavigate={navigateTo}
              onDeleteRental={(id) => setRentals((prev) => prev.filter((r) => r.id !== id))}
              onDeleteListing={(id) => setMarketListings((prev) => prev.filter((m) => m.id !== id))}
              onDeleteWorker={(id) => setWorkers((prev) => prev.filter((w) => w.id !== id))}
              onCancelBooking={(id) =>
                setBookings((prev) =>
                  prev.map((bk) => (bk.id === id ? { ...bk, status: 'Cancelled' } : bk))
                )
              }
            />
          )}

          {activeTab === 'advisory' && (
            <AdvisoryHub
              inputs={inputs}
              onChangeInputs={setInputs}
              onReset={handleReset}
              prediction={prediction}
              baselineYield={baselineYield}
              cluster={assignedCluster}
              advisory={advisory}
              language={language}
              t={t}
              onOpenClusterTab={() => navigateTo('clusters')}
              onOpenLocationPicker={() => setLocationPickerOpen(true)}
              liveLocation={liveLocation}
              liveWeather={liveWeather}
              onSelectLocation={handleSelectLiveLocation}
            />
          )}

          {activeTab === 'leaf-doctor' && (
            <LeafDoctor
              inputs={inputs}
              language={language}
              tabularResult={tabularResult}
              leafResult={leafResult}
              onLeafResultChange={setLeafResult}
              t={t}
            />
          )}

          {activeTab === 'clusters' && (
            <FieldProfiles
              inputs={inputs}
              assignedCluster={assignedCluster}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'metrics' && <ModelMetricsLab t={t} />}
        </main>

        {/* Subtle Desktop Footer */}
        <footer className="hidden lg:flex max-w-[1220px] w-full mx-auto px-8 py-5 border-t border-emerald-900/8 text-xs text-slate-500 items-center justify-between gap-3">
          <span>{t.brand} · Smart Crop Health, Marketplace &amp; Agricultural Advisory</span>
          <button
            type="button"
            onClick={() => setRoadmapOpen(true)}
            className="text-[#0D6B2E] hover:underline font-semibold cursor-pointer"
          >
            {t.navRoadmap} →
          </button>
        </footer>

        {/* Mobile Bottom Bar — Exact 5 Slots from Screenshot */}
        <nav
          aria-label="Bottom navigation"
          className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-emerald-950/8 rounded-t-[24px] shadow-[0_-4px_20px_rgba(15,42,29,0.08)] h-[66px] px-2"
        >
          <div className="grid grid-cols-5 items-center h-full max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer ${
                activeTab === 'home' ? 'text-[#0D6B2E]' : 'text-slate-400'
              }`}
            >
              <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.5 : 2} />
              <span className="text-[10px] font-bold whitespace-nowrap">{homeLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('buy-sell')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer ${
                activeTab === 'buy-sell' ? 'text-[#0D6B2E]' : 'text-slate-400'
              }`}
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={activeTab === 'buy-sell' ? 2.5 : 2} />
              <span className="text-[10px] font-bold whitespace-nowrap">{buySellLabel}</span>
            </button>

            {/* Elevated Center Sprout Button */}
            <div className="flex flex-col items-center justify-center -mt-6">
              <button
                type="button"
                onClick={() => navigateTo('advisory')}
                aria-label={myFarmLabel}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-4 border-white transition-transform active:scale-95 cursor-pointer ${
                  activeTab === 'advisory'
                    ? 'bg-[#0D6B2E] text-white'
                    : 'bg-[#D7F3DA] text-[#0D6B2E]'
                }`}
              >
                <Sprout className="w-6 h-6" strokeWidth={2.4} />
              </button>
              <span
                className={`text-[10px] font-bold mt-0.5 whitespace-nowrap ${
                  activeTab === 'advisory' ? 'text-[#0D6B2E]' : 'text-slate-600'
                }`}
              >
                {myFarmLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('rent')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer ${
                activeTab === 'rent' ? 'text-[#0D6B2E]' : 'text-slate-400'
              }`}
            >
              <Tractor className="w-5 h-5" strokeWidth={activeTab === 'rent' ? 2.5 : 2} />
              <span className="text-[10px] font-bold whitespace-nowrap">{rentLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('my-ads')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer ${
                activeTab === 'my-ads' ? 'text-[#0D6B2E]' : 'text-slate-400'
              }`}
            >
              <User className="w-5 h-5" strokeWidth={activeTab === 'my-ads' ? 2.5 : 2} />
              <span className="text-[10px] font-bold whitespace-nowrap">{myAdsLabel}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Floating Lime-Green Sprout Bot Button */}
      {!chatOpen && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label={t.askAi}
          title={t.askAi}
          className="fixed bottom-[82px] right-4 lg:bottom-6 lg:right-6 z-40 w-[58px] h-[58px] rounded-full sprout-bot-fab flex items-center justify-center cursor-pointer no-print"
        >
          <SproutBotIcon />
        </button>
      )}

      <ChatDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        inputs={inputs}
        prediction={prediction}
        cluster={assignedCluster}
        leafResult={leafResult}
        language={language}
        t={t}
      />

      <RoadmapModal
        open={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
        t={t}
      />

      <LocationPickerModal
        open={locationPickerOpen}
        currentLocation={liveLocation}
        language={language}
        onClose={() => setLocationPickerOpen(false)}
        onSelectLocation={handleSelectLiveLocation}
      />

      <Analytics />
      <SpeedInsights />
    </div>
  );

  if (!mapsApiKey) {
    return (
      <>
        {appContent}
        <Analytics />
        <SpeedInsights />
      </>
    );
  }

  return (
    <>
      <APIProvider
        apiKey={mapsApiKey}
        libraries={['marker']}
        language={language === 'kn' ? 'kn' : language === 'hi' ? 'hi' : 'en'}
        region="IN"
      >
        {appContent}
      </APIProvider>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
