import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Plus,
  Receipt,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { CropType, Language } from '../../types/agri';
import { formatCropLabel, MAIN_CROPS } from '../../data/agriData';
import {
  CROP_EXPENSE_CATEGORIES,
  EXPENSE_CATEGORIES,
  formatMoney,
  todayIso,
  type CropExpenseEntry,
  type ExpenseCategory,
  type ExpenseKind,
  type FarmExpenseEntry,
  type MyBookEntry,
} from './types';

/* ---------------- 6. GENERAL FARM EXPENSES ---------------- */
export function ExpensesManager({
  entries,
  onAdd,
  onDelete,
}: {
  entries: FarmExpenseEntry[];
  onAdd: (entry: FarmExpenseEntry) => void;
  onDelete: (id: string) => void;
}) {
  const [kind, setKind] = useState<ExpenseKind>('expense');
  const [category, setCategory] = useState<ExpenseCategory>('Labour');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso);
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of entries) {
      if (e.kind === 'income') income += e.amount;
      else expense += e.amount;
    }
    return { income, expense, net: income - expense };
  }, [entries]);

  const visible = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.kind === filter)),
    [entries, filter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return;
    onAdd({
      id: `exp-${Date.now()}`,
      kind,
      category,
      amount: Math.round(num),
      note: note.trim() || category,
      date: date || todayIso(),
    });
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-red-50 border border-red-200/70 p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-red-700">Total Spent</div>
          <div className="font-display text-lg sm:text-xl font-extrabold text-red-800 tabular-nums mt-0.5">
            {formatMoney(summary.expense)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-[#0D6B2E]">Total Income</div>
          <div className="font-display text-lg sm:text-xl font-extrabold text-[#0D6B2E] tabular-nums mt-0.5">
            {formatMoney(summary.income)}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-slate-600">Net Balance</div>
          <div
            className={`font-display text-lg sm:text-xl font-extrabold tabular-nums mt-0.5 ${
              summary.net >= 0 ? 'text-[#0D6B2E]' : 'text-red-700'
            }`}
          >
            {formatMoney(summary.net)}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#0D6B2E]" />
            <h3 className="font-display font-bold text-base text-[#0F172A]">Add Expense / Income</h3>
          </div>
          <div className="inline-flex p-0.5 bg-[#F1F5F2] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setKind('expense');
                if (category === 'Crop Sale') setCategory('Labour');
              }}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                kind === 'expense' ? 'bg-red-600 text-white' : 'text-slate-600'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('income');
                setCategory('Crop Sale');
              }}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                kind === 'income' ? 'bg-[#0D6B2E] text-white' : 'text-slate-600'
              }`}
            >
              Income
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-medium"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            required
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Entry</span>
        </button>
      </form>

      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0F172A]">Saved Entries ({visible.length})</span>
          <div className="flex gap-1.5">
            {(['all', 'expense', 'income'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                  filter === f ? 'bg-[#0D6B2E] text-white' : 'bg-[#EBF7EC] text-[#0D6B2E]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="text-center text-xs text-slate-500 py-8">
            No entries yet. Add your first farm expense or sale above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0F172A] truncate">{e.note}</div>
                  <div className="text-xs text-slate-500">
                    {e.category} · {e.date}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-display text-sm sm:text-base font-extrabold tabular-nums ${
                      e.kind === 'income' ? 'text-[#0D6B2E]' : 'text-red-700'
                    }`}
                  >
                    {e.kind === 'income' ? '+' : '-'}
                    {formatMoney(e.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label="Delete entry"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 7. CROP-WISE EXPENSES (15 MAIN CROPS) ---------------- */
export function CropExpensesManager({
  entries,
  defaultCrop,
  language,
  onAdd,
  onDelete,
}: {
  entries: CropExpenseEntry[];
  defaultCrop: CropType;
  language: Language;
  onAdd: (entry: CropExpenseEntry) => void;
  onDelete: (id: string) => void;
}) {
  const [crop, setCrop] = useState<CropType>(defaultCrop);
  const [category, setCategory] = useState<Exclude<ExpenseCategory, 'Crop Sale'>>('Fertilizer');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso);
  const [filterCrop, setFilterCrop] = useState<'All' | CropType>('All');

  const totalsByCrop = useMemo(() => {
    const map = new Map<CropType, number>();
    for (const e of entries) {
      map.set(e.crop, (map.get(e.crop) ?? 0) + e.amount);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const grandTotal = useMemo(
    () => entries.reduce((sum, e) => sum + e.amount, 0),
    [entries]
  );

  const visible = useMemo(
    () => (filterCrop === 'All' ? entries : entries.filter((e) => e.crop === filterCrop)),
    [entries, filterCrop]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return;
    onAdd({
      id: `cexp-${Date.now()}`,
      crop,
      category,
      amount: Math.round(num),
      note: note.trim() || `${crop} ${category}`,
      date: date || todayIso(),
    });
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#0D6B2E]">Total Crop Expenses</div>
          <div className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {formatMoney(grandTotal)}
          </div>
        </div>
        <div className="text-xs font-semibold text-[#0D6B2E]">
          Tracked across {totalsByCrop.length} crop{totalsByCrop.length === 1 ? '' : 's'}
        </div>
      </div>

      {totalsByCrop.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-bold text-slate-600 uppercase tracking-wide">
            Spend by Crop
          </div>
          {totalsByCrop.map(([cropName, sum]) => {
            const pct = grandTotal > 0 ? Math.round((sum / grandTotal) * 100) : 0;
            return (
              <div key={cropName} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>{formatCropLabel(cropName, language)}</span>
                  <span className="tabular-nums text-[#0D6B2E]">
                    {formatMoney(sum)} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-[#0D6B2E] rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-[#0D6B2E]" />
          <h3 className="font-display font-bold text-base text-[#0F172A]">Log Crop Expense</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value as CropType)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-semibold"
          >
            {MAIN_CROPS.map((c) => (
              <option key={c.value} value={c.value}>
                {formatCropLabel(c.value, language)}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Exclude<ExpenseCategory, 'Crop Sale'>)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-medium"
          >
            {CROP_EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            required
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            placeholder="Details (e.g., 2 bags urea)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Save Crop Expense</span>
        </button>
      </form>

      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0F172A]">History ({visible.length})</span>
          <select
            value={filterCrop}
            onChange={(e) => setFilterCrop(e.target.value as 'All' | CropType)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            <option value="All">All 15 Crops</option>
            {MAIN_CROPS.map((c) => (
              <option key={c.value} value={c.value}>
                {formatCropLabel(c.value, language)}
              </option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <p className="text-center text-xs text-slate-500 py-8">
            No crop expenses logged yet. Select a crop above and add your first cost.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0F172A] truncate">{e.note}</div>
                  <div className="text-xs text-slate-500">
                    {formatCropLabel(e.crop, language)} · {e.category} · {e.date}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-display text-sm sm:text-base font-extrabold text-[#0F172A] tabular-nums">
                    {formatMoney(e.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label="Delete crop expense"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 8. MY BOOK (KHATA / LEDGER) ---------------- */
export function MyBookLedger({
  entries,
  onAdd,
  onDelete,
}: {
  entries: MyBookEntry[];
  onAdd: (entry: MyBookEntry) => void;
  onDelete: (id: string) => void;
}) {
  const [person, setPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<'gave' | 'got'>('gave');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso);
  const [search, setSearch] = useState('');

  const { totalGave, totalGot, byPerson } = useMemo(() => {
    let gave = 0;
    let got = 0;
    const map = new Map<string, { gave: number; got: number; phone?: string }>();
    for (const e of entries) {
      if (e.type === 'gave') gave += e.amount;
      else got += e.amount;
      const key = e.person.trim();
      const prev = map.get(key) ?? { gave: 0, got: 0, phone: e.phone };
      map.set(key, {
        gave: prev.gave + (e.type === 'gave' ? e.amount : 0),
        got: prev.got + (e.type === 'got' ? e.amount : 0),
        phone: prev.phone || e.phone,
      });
    }
    return {
      totalGave: gave,
      totalGot: got,
      byPerson: Array.from(map.entries()).sort(
        (a, b) => Math.abs(b[1].gave - b[1].got) - Math.abs(a[1].gave - a[1].got)
      ),
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.person.toLowerCase().includes(q) ||
        e.note.toLowerCase().includes(q) ||
        (e.phone ?? '').includes(q)
    );
  }, [entries, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!person.trim() || !Number.isFinite(num) || num <= 0) return;
    onAdd({
      id: `mb-${Date.now()}`,
      person: person.trim(),
      phone: phone.trim() || undefined,
      type,
      amount: Math.round(num),
      note: note.trim() || (type === 'gave' ? 'You gave' : 'You got'),
      date: date || todayIso(),
    });
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-red-50 border border-red-200/70 p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-red-700 inline-flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> You Gave
          </div>
          <div className="font-display text-lg sm:text-xl font-extrabold text-red-800 tabular-nums mt-0.5">
            {formatMoney(totalGave)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-[#0D6B2E] inline-flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5" /> You Got
          </div>
          <div className="font-display text-lg sm:text-xl font-extrabold text-[#0D6B2E] tabular-nums mt-0.5">
            {formatMoney(totalGot)}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4">
          <div className="text-[11px] font-semibold text-slate-600">To Receive</div>
          <div
            className={`font-display text-lg sm:text-xl font-extrabold tabular-nums mt-0.5 ${
              totalGave - totalGot >= 0 ? 'text-[#0D6B2E]' : 'text-red-700'
            }`}
          >
            {formatMoney(totalGave - totalGot)}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0D6B2E]" />
            <h3 className="font-display font-bold text-base text-[#0F172A]">My Book (Khata)</h3>
          </div>
          <div className="inline-flex p-0.5 bg-[#F1F5F2] rounded-lg">
            <button
              type="button"
              onClick={() => setType('gave')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                type === 'gave' ? 'bg-red-600 text-white' : 'text-slate-600'
              }`}
            >
              You Gave
            </button>
            <button
              type="button"
              onClick={() => setType('got')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                type === 'got' ? 'bg-[#0D6B2E] text-white' : 'text-slate-600'
              }`}
            >
              You Got
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Person / Shop Name *"
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
          />
          <input
            type="number"
            min={1}
            required
            placeholder="Amount (₹) *"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
          />
          <input
            type="tel"
            placeholder="Phone (optional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            placeholder="Note (e.g., fertilizer advance)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Save to My Book</span>
        </button>
      </form>

      {byPerson.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-bold text-slate-600 uppercase tracking-wide">
            Balance by Person
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {byPerson.map(([name, stat]) => {
              const net = stat.gave - stat.got;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSearch(name)}
                  className="text-left rounded-xl bg-[#F5F8F5] hover:bg-[#EBF7EC] border border-emerald-900/10 px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0F172A] truncate">{name}</div>
                    {stat.phone && <div className="text-[11px] text-slate-500">{stat.phone}</div>}
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-display text-sm font-extrabold tabular-nums ${
                        net > 0 ? 'text-[#0D6B2E]' : net < 0 ? 'text-red-700' : 'text-slate-600'
                      }`}
                    >
                      {formatMoney(Math.abs(net))}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      {net > 0 ? 'They owe you' : net < 0 ? 'You owe' : 'Settled'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0F172A]">
            Ledger Entries ({filteredEntries.length})
          </span>
          <div className="relative sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search person or note..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#F5F8F5] border border-slate-200 text-xs"
            />
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <p className="text-center text-xs text-slate-500 py-8">
            No khata entries yet. Record money given or received above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEntries.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0F172A] truncate">
                    {e.person}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {e.note} · {e.date}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div
                      className={`font-display text-sm sm:text-base font-extrabold tabular-nums ${
                        e.type === 'got' ? 'text-[#0D6B2E]' : 'text-red-700'
                      }`}
                    >
                      {e.type === 'got' ? '+' : '-'}
                      {formatMoney(e.amount)}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400">
                      {e.type === 'got' ? 'Got' : 'Gave'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label="Delete khata entry"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
