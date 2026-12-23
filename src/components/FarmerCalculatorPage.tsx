import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Landmark,
  Percent,
  PiggyBank,
  Receipt,
  Sprout,
  Tractor,
  Wallet,
} from 'lucide-react';
import type { CropType, Language } from '../types/agri';
import { loadStored, saveStored } from '../data/marketplaceData';
import {
  CropProfitCalculator,
  EmiCalculator,
  InterestCalculator,
  SipCalculator,
  TractorAreaCalculator,
} from './calculator/FarmCalculators';
import {
  CropExpensesManager,
  ExpensesManager,
  MyBookLedger,
} from './calculator/FarmBooks';
import {
  CALC_STORAGE_KEYS,
  formatMoney,
  type CalculatorToolId,
  type CropExpenseEntry,
  type FarmExpenseEntry,
  type MyBookEntry,
} from './calculator/types';

interface FarmerCalculatorPageProps {
  defaultCrop: CropType;
  language: Language;
}

interface MenuItem {
  id: Exclude<CalculatorToolId, 'menu'>;
  title: string;
  knTitle: string;
  hiTitle: string;
  desc: string;
  Icon: typeof Tractor;
  iconBg: string;
  iconColor: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'tractor',
    title: 'Tractor Calculator (Area)',
    knTitle: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಲೆಕ್ಕಾಚಾರ (ವಿಸ್ತೀರ್ಣ)',
    hiTitle: 'ट्रैक्टर कैलकुलेटर (क्षेत्रफल)',
    desc: 'Acres, guntas, length × width, hours & bill total',
    Icon: Tractor,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
  },
  {
    id: 'expenses',
    title: 'Expenses',
    knTitle: 'ಖರ್ಚು-ವೆಚ್ಚಗಳು',
    hiTitle: 'खर्च और आय',
    desc: 'Daily farm expenses, income & net balance',
    Icon: Wallet,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  {
    id: 'crop-calc',
    title: 'Crop Calculator',
    knTitle: 'ಬೆಳೆ ಲಾಭ ಲೆಕ್ಕಾಚಾರ',
    hiTitle: 'फसल कैलकुलेटर',
    desc: 'Profit estimate for all 15 main crops',
    Icon: Sprout,
    iconBg: 'bg-[#EBF7EC]',
    iconColor: 'text-[#0D6B2E]',
  },
  {
    id: 'crop-expenses',
    title: 'Crop Expenses',
    knTitle: 'ಬೆಳೆವಾರು ಖರ್ಚು',
    hiTitle: 'फसल खर्च',
    desc: 'Track seed, fertilizer & labour per crop',
    Icon: Receipt,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
  },
  {
    id: 'interest',
    title: 'Interest Calculator',
    knTitle: 'ಬಡ್ಡಿ ಲೆಕ್ಕಾಚಾರ',
    hiTitle: 'ब्याज कैलकुलेटर',
    desc: 'Village monthly (₹/100), Simple & Compound',
    Icon: Percent,
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-700',
  },
  {
    id: 'emi',
    title: 'EMI Calculator',
    knTitle: 'EMI ಲೆಕ್ಕಾಚಾರ',
    hiTitle: 'EMI कैलकुलेटर',
    desc: 'Tractor, KCC & pump loan monthly payment',
    Icon: Landmark,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-700',
  },
  {
    id: 'sip',
    title: 'SIP Calculator',
    knTitle: 'SIP ಉಳಿತಾಯ ಲೆಕ್ಕ',
    hiTitle: 'SIP कैलकुलेटर',
    desc: 'Plan monthly savings & future growth',
    Icon: PiggyBank,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
  {
    id: 'my-book',
    title: 'My Book',
    knTitle: 'ನನ್ನ ಪುಸ್ತಕ (ಖಾತಾ)',
    hiTitle: 'मेरी बही (खाता)',
    desc: 'Track who owes you & whom you owe',
    Icon: BookOpen,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
  },
];

export function FarmerCalculatorPage({ defaultCrop, language }: FarmerCalculatorPageProps) {
  const [activeTool, setActiveTool] = useState<CalculatorToolId>('menu');

  const [expenses, setExpenses] = useState<FarmExpenseEntry[]>(() =>
    loadStored<FarmExpenseEntry[]>(CALC_STORAGE_KEYS.expenses, [])
  );
  const [cropExpenses, setCropExpenses] = useState<CropExpenseEntry[]>(() =>
    loadStored<CropExpenseEntry[]>(CALC_STORAGE_KEYS.cropExpenses, [])
  );
  const [bookEntries, setBookEntries] = useState<MyBookEntry[]>(() =>
    loadStored<MyBookEntry[]>(CALC_STORAGE_KEYS.myBook, [])
  );

  useEffect(() => saveStored(CALC_STORAGE_KEYS.expenses, expenses), [expenses]);
  useEffect(() => saveStored(CALC_STORAGE_KEYS.cropExpenses, cropExpenses), [cropExpenses]);
  useEffect(() => saveStored(CALC_STORAGE_KEYS.myBook, bookEntries), [bookEntries]);

  const stats = useMemo(() => {
    let income = 0;
    let spent = 0;
    for (const e of expenses) {
      if (e.kind === 'income') income += e.amount;
      else spent += e.amount;
    }
    const cropTotal = cropExpenses.reduce((s, e) => s + e.amount, 0);
    let gave = 0;
    let got = 0;
    for (const b of bookEntries) {
      if (b.type === 'gave') gave += b.amount;
      else got += b.amount;
    }
    return {
      expenseNet: income - spent,
      spent,
      cropTotal,
      bookBalance: gave - got,
    };
  }, [expenses, cropExpenses, bookEntries]);

  const pageTitle =
    language === 'kn'
      ? 'ರೈತ ಕ್ಯಾಲ್ಕುಲೇಟರ್'
      : language === 'hi'
      ? 'किसान कैलकुलेटर'
      : 'Farmer Calculator';

  const labelFor = (item: MenuItem) =>
    language === 'kn' ? item.knTitle : language === 'hi' ? item.hiTitle : item.title;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">{pageTitle}</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {language === 'kn'
              ? 'ಟ್ರ್ಯಾಕ್ಟರ್, ಬೆಳೆ ಲಾಭ, ಬಡ್ಡಿ, EMI, SIP ಮತ್ತು ಖಾತಾ ಪುಸ್ತಕ'
              : language === 'hi'
              ? 'ट्रैक्टर, फसल लाभ, ब्याज, EMI, SIP और खाता बही'
              : 'Tractor area, expenses, crop profit, interest, EMI, SIP & khata book'}
          </p>
        </div>

        {activeTool !== 'menu' && (
          <button
            type="button"
            onClick={() => setActiveTool('menu')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EBF7EC] hover:bg-[#d7efd9] text-[#0D6B2E] text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All 8 Tools</span>
          </button>
        )}
      </div>

      {/* Menu View */}
      {activeTool === 'menu' && (
        <div className="space-y-5">
          {/* Quick Saved Summary Strip */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActiveTool('expenses')}
              className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 text-left hover:bg-[#dff2e1] transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-semibold text-[#0D6B2E]">Expenses Spent</div>
              <div className="font-display text-base sm:text-xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                {formatMoney(stats.spent)}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('crop-expenses')}
              className="rounded-2xl bg-white border border-emerald-900/12 p-3.5 text-left hover:bg-[#F5F8F5] transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-semibold text-slate-600">Crop Expenses</div>
              <div className="font-display text-base sm:text-xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                {formatMoney(stats.cropTotal)}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('my-book')}
              className="rounded-2xl bg-white border border-emerald-900/12 p-3.5 text-left hover:bg-[#F5F8F5] transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-semibold text-slate-600">My Book Balance</div>
              <div
                className={`font-display text-base sm:text-xl font-extrabold tabular-nums mt-0.5 ${
                  stats.bookBalance >= 0 ? 'text-[#0D6B2E]' : 'text-red-700'
                }`}
              >
                {formatMoney(stats.bookBalance)}
              </div>
            </button>
          </div>

          {/* 8 Crisp Tool Cards matching screenshot list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTool(item.id)}
                  className="farmer-feature-card rounded-2xl px-4 py-4 flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 border border-black/5`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-[15px] sm:text-base font-bold text-[#0F172A] leading-snug truncate">
                        {labelFor(item)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#0D6B2E] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Tool Views */}
      {activeTool === 'tractor' && (
        <TractorAreaCalculator
          onSaveExpense={(entry) => setExpenses((prev) => [entry, ...prev])}
        />
      )}

      {activeTool === 'expenses' && (
        <ExpensesManager
          entries={expenses}
          onAdd={(entry) => setExpenses((prev) => [entry, ...prev])}
          onDelete={(id) => setExpenses((prev) => prev.filter((e) => e.id !== id))}
        />
      )}

      {activeTool === 'crop-calc' && (
        <CropProfitCalculator
          defaultCrop={defaultCrop}
          language={language}
          onSaveCropExpense={(entry) => setCropExpenses((prev) => [entry, ...prev])}
        />
      )}

      {activeTool === 'crop-expenses' && (
        <CropExpensesManager
          entries={cropExpenses}
          defaultCrop={defaultCrop}
          language={language}
          onAdd={(entry) => setCropExpenses((prev) => [entry, ...prev])}
          onDelete={(id) => setCropExpenses((prev) => prev.filter((e) => e.id !== id))}
        />
      )}

      {activeTool === 'interest' && <InterestCalculator />}
      {activeTool === 'emi' && <EmiCalculator />}
      {activeTool === 'sip' && <SipCalculator />}

      {activeTool === 'my-book' && (
        <MyBookLedger
          entries={bookEntries}
          onAdd={(entry) => setBookEntries((prev) => [entry, ...prev])}
          onDelete={(id) => setBookEntries((prev) => prev.filter((e) => e.id !== id))}
        />
      )}
    </div>
  );
}
