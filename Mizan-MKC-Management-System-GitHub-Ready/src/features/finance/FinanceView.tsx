import React, { useMemo, useRef, useState } from 'react';
import {
  Lock,
  Download,
  Plus,
  Search,
  Smartphone,
  Building2,
  Wallet,
  Banknote,
  ShieldAlert,
  CreditCard,
  ImagePlus,
  Eye,
  Trash2,
  CheckCircle2,
  History,
  LayoutDashboard,
} from 'lucide-react';
import {
  GivingCategory,
  NavSection,
  PaymentMethod,
  Role,
  Transaction,
} from '@/types/index';
import {
  canAccessFinance,
  canEditFinance,
  downloadCsv,
  formatCurrency,
} from '@/utils/index';
import { Modal } from '@/components/ui/Modal';

interface FinanceViewProps {
  transactions: Transaction[];
  role: Role;
  currency: 'ETB' | 'USD';
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'reference'>) => void;
  onSwitchToAdmin: () => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (title: string, description?: string) => void;
}

function createSampleReceiptDataUrl(method: PaymentMethod, amount: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="520" viewBox="0 0 420 520">
    <rect width="420" height="520" rx="16" fill="#F8FBF9" stroke="#BACBC0" stroke-width="2"/>
    <rect x="24" y="24" width="372" height="72" rx="10" fill="#087A50"/>
    <text x="44" y="56" fill="#FFFFFF" font-family="sans-serif" font-size="16" font-weight="bold">MIZAN MKC PAYMENT RECEIPT</text>
    <text x="44" y="78" fill="#E9F7EF" font-family="monospace" font-size="12">${method} · Verified Demo Slip</text>
    <text x="44" y="138" fill="#77827D" font-family="sans-serif" font-size="12">Amount Paid</text>
    <text x="44" y="172" fill="#17251F" font-family="sans-serif" font-size="28" font-weight="bold">ETB ${amount.toLocaleString()}</text>
    <line x1="24" y1="204" x2="396" y2="204" stroke="#D3E0D7" stroke-dasharray="5 5"/>
    <text x="44" y="240" fill="#77827D" font-family="sans-serif" font-size="12">Channel: ${method}</text>
    <text x="44" y="268" fill="#77827D" font-family="sans-serif" font-size="12">Status: Completed &amp; Confirmed</text>
    <text x="44" y="296" fill="#77827D" font-family="sans-serif" font-size="12">Date: 2026-11-24</text>
    <rect x="44" y="340" width="332" height="120" rx="10" fill="#E9F7EF" stroke="#16A36A" stroke-width="1"/>
    <text x="210" y="395" text-anchor="middle" fill="#087A50" font-family="sans-serif" font-size="14" font-weight="bold">PHOTO RECEIPT ATTACHED</text>
    <text x="210" y="420" text-anchor="middle" fill="#17251F" font-family="monospace" font-size="11">REF-${Math.floor(100000 + Math.random() * 899999)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  transactions,
  role,
  currency,
  onAddTransaction,
  onSwitchToAdmin,
  onNavigate,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GivingCategory>('All');
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethod>('All');

  const [recordOpen, setRecordOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<Transaction | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formState, setFormState] = useState({
    donorName: '',
    category: 'Tithe' as GivingCategory,
    amount: 5000,
    method: 'Telebirr' as PaymentMethod,
    note: '',
  });

  const [payState, setPayState] = useState({
    donorName: 'Abebe Tsegaye',
    category: 'Tithe' as GivingCategory,
    amount: 3500,
    method: 'Telebirr' as PaymentMethod,
    note: '',
    receiptPhotoUrl: '',
    receiptFileName: '',
  });

  const allowed = canAccessFinance(role);
  const editable = canEditFinance(role);

  const totals = useMemo(() => {
    const total = transactions.reduce((s, t) => s + t.amount, 0);
    const tithes = transactions
      .filter((t) => t.category === 'Tithe')
      .reduce((s, t) => s + t.amount, 0);
    const offerings = transactions
      .filter((t) => t.category === 'Offering')
      .reduce((s, t) => s + t.amount, 0);
    const others = total - tithes - offerings;
    return { total, tithes, offerings, others };
  }, [transactions]);

  const methodTotals = useMemo(() => {
    const methods: PaymentMethod[] = [
      'Telebirr',
      'CBE Birr',
      'Bank Transfer',
      'Mobile Money',
      'Cash',
    ];
    return methods.map((m) => {
      const sum = transactions
        .filter((t) => t.method === m)
        .reduce((s, t) => s + t.amount, 0);
      const count = transactions.filter((t) => t.method === m).length;
      return { method: m, sum, count };
    });
  }, [transactions]);

  const filteredTx = useMemo(() => {
    return transactions.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.donorName.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q);
      const matchCat = categoryFilter === 'All' || t.category === categoryFilter;
      const matchMethod = methodFilter === 'All' || t.method === methodFilter;
      return matchSearch && matchCat && matchMethod;
    });
  }, [transactions, search, categoryFilter, methodFilter]);

  if (!allowed) {
    return (
      <div className="bg-white border border-[#E8EEE9] rounded-xl p-10 max-w-xl mx-auto text-center mt-8">
        <div className="w-12 h-12 rounded-xl bg-[#E9F7EF] text-[#087A50] flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-[#17251F] font-display">
          Finance Branch Access Restricted
        </h1>
        <p className="text-sm text-[#77827D] mt-2 leading-relaxed">
          You are currently previewing the system as <strong className="text-[#17251F]">{role}</strong>. Congregation-wide financial ledgers and income reports are restricted to authorized Admin and Church Leadership accounts.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="px-4 py-2.5 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
          >
            Preview as Admin
          </button>
          <button
            type="button"
            onClick={() => onNavigate('giving')}
            className="px-4 py-2.5 rounded-lg border border-[#E8EEE9] text-[#17251F] text-xs font-semibold hover:bg-[#F5F8F6] cursor-pointer"
          >
            Go to Member Giving
          </button>
        </div>
      </div>
    );
  }

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.donorName.trim() || formState.amount <= 0) return;
    onAddTransaction({
      donorName: formState.donorName,
      category: formState.category,
      amount: formState.amount,
      currency: 'ETB',
      method: formState.method,
      date: new Date().toISOString().slice(0, 10),
      status: 'Verified',
      note: formState.note || 'Simulated ledger entry',
    });
    setFormState({
      donorName: '',
      category: 'Tithe',
      amount: 5000,
      method: 'Telebirr',
      note: '',
    });
    setRecordOpen(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPayState((prev) => ({
          ...prev,
          receiptPhotoUrl: reader.result as string,
          receiptFileName: file.name,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payState.donorName.trim() || payState.amount <= 0) return;
    onAddTransaction({
      donorName: payState.donorName,
      category: payState.category,
      amount: payState.amount,
      currency: 'ETB',
      method: payState.method,
      date: new Date().toISOString().slice(0, 10),
      status: 'Completed',
      note: payState.note || `Paid via ${payState.method}`,
      receiptPhotoUrl: payState.receiptPhotoUrl || undefined,
      receiptFileName: payState.receiptFileName || undefined,
    });
    setPayState({
      donorName: 'Abebe Tsegaye',
      category: 'Tithe',
      amount: 3500,
      method: 'Telebirr',
      note: '',
      receiptPhotoUrl: '',
      receiptFileName: '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setPayOpen(false);
    setActiveTab('history');
  };

  const handleExportReport = () => {
    downloadCsv(
      'church-finance-report.csv',
      ['ID', 'Reference', 'Donor', 'Category', 'Method', 'Amount (ETB)', 'Date', 'Status'],
      filteredTx.map((t) => [
        t.id,
        t.reference,
        t.donorName,
        t.category,
        t.method,
        t.amount,
        t.date,
        t.status,
      ])
    );
    onNotify('Financial report exported', `${filteredTx.length} transactions saved to CSV.`);
  };

  const methodIcon = (method: PaymentMethod) => {
    if (method === 'Telebirr' || method === 'CBE Birr' || method === 'Mobile Money') {
      return <Smartphone className="w-4 h-4 text-[#087A50]" />;
    }
    if (method === 'Bank Transfer') {
      return <Building2 className="w-4 h-4 text-[#087A50]" />;
    }
    return <Banknote className="w-4 h-4 text-[#087A50]" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Finance Branch
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5">
            Simulated church treasury · Pay with photo receipt and track payment history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPayOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Pay
          </button>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E8EEE9] bg-white text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#77827D]" />
            Financial Report
          </button>

          {editable && (
            <button
              type="button"
              onClick={() => setRecordOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#087A50] bg-white text-[#087A50] hover:bg-[#E9F7EF] text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Entry
            </button>
          )}
        </div>
      </div>

      {/* Overview vs Payment History Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white text-[#087A50] shadow-xs'
                : 'text-[#77827D] hover:text-[#17251F]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white text-[#087A50] shadow-xs'
                : 'text-[#77827D] hover:text-[#17251F]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Payment History ({transactions.length})
          </button>
        </div>

        {!editable && (
          <div className="flex items-center gap-2 text-xs text-[#77827D]">
            <ShieldAlert className="w-4 h-4 text-[#087A50] shrink-0" />
            <span>Church Leaders have read-only ledger access and can submit payments.</span>
          </div>
        )}
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: 'Total Income', value: formatCurrency(totals.total, currency), note: 'All categories combined' },
              { label: 'Tithes', value: formatCurrency(totals.tithes, currency), note: 'Regular covenant tithes' },
              { label: 'Offerings', value: formatCurrency(totals.offerings, currency), note: 'Weekly worship baskets' },
              { label: 'Other Contributions', value: formatCurrency(totals.others, currency), note: 'Building, Missions & Care' },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E8EEE9] rounded-xl p-5">
                <span className="text-xs font-medium text-[#77827D]">{kpi.label}</span>
                <p className="text-2xl font-bold text-[#17251F] font-display tabular-nums mt-2">
                  {kpi.value}
                </p>
                <p className="text-xs text-[#77827D] mt-1">{kpi.note}</p>
              </div>
            ))}
          </div>

          {/* Payment Methods & Recent Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#E8EEE9] rounded-xl p-6">
              <h2 className="text-base font-semibold text-[#17251F] font-display">
                Payment Channels (Simulation)
              </h2>
              <p className="text-xs text-[#77827D] mt-0.5 mb-4">
                Click a channel to filter transactions
              </p>
              <div className="divide-y divide-[#E8EEE9]">
                {methodTotals.map((item) => {
                  const active = methodFilter === item.method;
                  return (
                    <button
                      key={item.method}
                      type="button"
                      onClick={() => setMethodFilter(active ? 'All' : item.method)}
                      className={`w-full py-3 px-2 -mx-2 rounded-lg flex items-center justify-between text-left transition-colors cursor-pointer ${
                        active ? 'bg-[#E9F7EF]' : 'hover:bg-[#F8FBF9]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#E9F7EF] flex items-center justify-center">
                          {methodIcon(item.method)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#17251F]">
                            {item.method}
                          </p>
                          <p className="text-[11px] text-[#77827D] tabular-nums">
                            {item.count} transactions
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#17251F] font-mono tabular-nums">
                        {formatCurrency(item.sum, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden flex flex-col">
              <div className="p-4 border-b-2 border-[#BACBC0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#77827D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search donor or reference..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
                  />
                </div>

                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as 'All' | GivingCategory)
                  }
                  className="px-3 py-2 text-xs font-medium border border-[#E8EEE9] rounded-lg bg-white focus:outline-none focus:border-[#087A50]"
                >
                  <option value="All">All Categories</option>
                  <option value="Tithe">Tithe</option>
                  <option value="Offering">Offering</option>
                  <option value="Building Fund">Building Fund</option>
                  <option value="Missions">Missions</option>
                  <option value="Benevolence">Benevolence</option>
                </select>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                      <th className="py-3 px-4">Reference & Donor</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EEE9] text-xs">
                    {filteredTx.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#F9FCFA]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#17251F]">{tx.donorName}</p>
                          <p className="text-[11px] text-[#77827D] font-mono tabular-nums">
                            {tx.reference} · {tx.date}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#17251F]">
                          {tx.category}
                        </td>
                        <td className="py-3 px-4 text-[#77827D]">{tx.method}</td>
                        <td className="py-3 px-4 text-right font-semibold text-[#087A50] font-mono tabular-nums">
                          {formatCurrency(tx.amount, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Payment History Tab */
        <div className="space-y-4">
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#77827D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search payment history by name, reference, or note..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter payment category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | GivingCategory)
                }
                className="px-3 py-2 text-xs font-medium border border-[#E8EEE9] rounded-lg bg-white"
              >
                <option value="All">All Categories</option>
                <option value="Tithe">Tithe</option>
                <option value="Offering">Offering</option>
                <option value="Building Fund">Building Fund</option>
                <option value="Missions">Missions</option>
                <option value="Benevolence">Benevolence</option>
              </select>

              <select
                aria-label="Filter payment method"
                value={methodFilter}
                onChange={(e) =>
                  setMethodFilter(e.target.value as 'All' | PaymentMethod)
                }
                className="px-3 py-2 text-xs font-medium border border-[#E8EEE9] rounded-lg bg-white"
              >
                <option value="All">All Methods</option>
                <option value="Telebirr">Telebirr</option>
                <option value="CBE Birr">CBE Birr</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <div className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[11px] font-semibold text-[#77827D]">
                    <th className="py-3 px-4">Date & Reference</th>
                    <th className="py-3 px-4">Contributor</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-right">Photo Receipt</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {filteredTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F9FCFA]">
                      <td className="py-3 px-4 tabular-nums">
                        <p className="font-medium text-[#17251F]">{tx.date}</p>
                        <p className="text-[11px] text-[#77827D] font-mono">
                          {tx.reference}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#17251F]">{tx.donorName}</p>
                        {tx.note && (
                          <p className="text-[11px] text-[#77827D] truncate max-w-[200px]">
                            {tx.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#17251F]">
                        {tx.category}
                      </td>
                      <td className="py-3 px-4 text-[#77827D]">{tx.method}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-[#087A50] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#17251F] font-mono tabular-nums">
                        {formatCurrency(tx.amount, currency)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setViewingReceipt(tx)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {tx.receiptPhotoUrl ? 'View Photo' : 'View Slip'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Pay with Photo Receipt Modal */}
      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Make Payment & Attach Photo Receipt"
        subtitle="Frontend payment simulation — attach a receipt screenshot or photo"
      >
        <form onSubmit={handlePaySubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Payer / Member Name
              </label>
              <input
                type="text"
                required
                value={payState.donorName}
                onChange={(e) =>
                  setPayState({ ...payState, donorName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Category
              </label>
              <select
                value={payState.category}
                onChange={(e) =>
                  setPayState({
                    ...payState,
                    category: e.target.value as GivingCategory,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Tithe">Tithe</option>
                <option value="Offering">Offering</option>
                <option value="Building Fund">Building Fund</option>
                <option value="Missions">Missions</option>
                <option value="Benevolence">Benevolence</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Payment Method
              </label>
              <select
                value={payState.method}
                onChange={(e) =>
                  setPayState({
                    ...payState,
                    method: e.target.value as PaymentMethod,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Telebirr">Telebirr</option>
                <option value="CBE Birr">CBE Birr</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Amount (ETB)
              </label>
              <input
                type="number"
                min={50}
                required
                value={payState.amount}
                onChange={(e) =>
                  setPayState({ ...payState, amount: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Note / Transaction Ref
              </label>
              <input
                type="text"
                value={payState.note}
                onChange={(e) =>
                  setPayState({ ...payState, note: e.target.value })
                }
                placeholder="Optional note"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            {/* Photo Receipt Upload */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#17251F]">
                  Photo Receipt (Screenshot / Camera Slip)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPayState((prev) => ({
                      ...prev,
                      receiptPhotoUrl: createSampleReceiptDataUrl(
                        prev.method,
                        prev.amount
                      ),
                      receiptFileName: `${prev.method.toLowerCase().replace(/\s+/g, '-')}-receipt-sample.png`,
                    }))
                  }
                  className="text-[11px] font-semibold text-[#087A50] hover:underline cursor-pointer"
                >
                  Use sample receipt photo
                </button>
              </div>

              {payState.receiptPhotoUrl ? (
                <div className="border border-[#BACBC0] rounded-xl p-3 bg-[#F8FBF9] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={payState.receiptPhotoUrl}
                      alt="Uploaded payment receipt preview"
                      className="w-14 h-14 rounded-lg object-cover border border-[#BACBC0] bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#17251F] truncate">
                        {payState.receiptFileName || 'Attached receipt photo'}
                      </p>
                      <p className="text-[11px] text-[#087A50]">
                        Photo receipt ready for submission
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPayState((prev) => ({
                        ...prev,
                        receiptPhotoUrl: '',
                        receiptFileName: '',
                      }));
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    aria-label="Remove receipt photo"
                    className="p-2 rounded-lg text-[#77827D] hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-[#BACBC0] rounded-xl p-5 bg-[#F8FBF9] hover:border-[#087A50] transition-colors cursor-pointer text-center">
                  <ImagePlus className="w-5 h-5 text-[#087A50]" />
                  <span className="text-xs font-semibold text-[#17251F]">
                    Click to upload receipt photo
                  </span>
                  <span className="text-[11px] text-[#77827D]">
                    PNG, JPG, or screenshot from Telebirr / CBE Birr
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#77827D]">
              Demo simulation · Adds to Payment History
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPayOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                Submit Payment
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* View Receipt / Photo Receipt Modal */}
      <Modal
        open={Boolean(viewingReceipt)}
        onClose={() => setViewingReceipt(null)}
        title="Payment Receipt Details"
        subtitle={viewingReceipt ? `Reference ${viewingReceipt.reference}` : undefined}
      >
        {viewingReceipt && (
          <div className="space-y-4">
            {viewingReceipt.receiptPhotoUrl ? (
              <div className="border-2 border-[#BACBC0] rounded-xl overflow-hidden bg-[#F8FBF9]">
                <img
                  src={viewingReceipt.receiptPhotoUrl}
                  alt={`Receipt for ${viewingReceipt.reference}`}
                  className="w-full max-h-72 object-contain mx-auto"
                />
                {viewingReceipt.receiptFileName && (
                  <div className="px-3 py-2 border-t border-[#E8EEE9] bg-white text-[11px] text-[#77827D] font-mono">
                    File: {viewingReceipt.receiptFileName}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#F8FBF9] border border-[#E8EEE9] rounded-xl p-5 text-center">
                <p className="text-xs text-[#77827D]">Digital Receipt Amount</p>
                <p className="text-2xl font-bold text-[#087A50] font-display tabular-nums mt-1">
                  {formatCurrency(viewingReceipt.amount, currency)}
                </p>
                <p className="text-xs text-[#77827D] mt-1">
                  No photo attachment uploaded for this ledger record.
                </p>
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-b border-[#E8EEE9] py-3.5">
              <div>
                <dt className="text-[#77827D]">Contributor</dt>
                <dd className="font-semibold text-[#17251F] mt-0.5">
                  {viewingReceipt.donorName}
                </dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Amount</dt>
                <dd className="font-semibold text-[#087A50] font-mono tabular-nums mt-0.5">
                  {formatCurrency(viewingReceipt.amount, currency)}
                </dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Category & Method</dt>
                <dd className="font-medium text-[#17251F] mt-0.5">
                  {viewingReceipt.category} · {viewingReceipt.method}
                </dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Date</dt>
                <dd className="font-mono tabular-nums text-[#17251F] mt-0.5">
                  {viewingReceipt.date}
                </dd>
              </div>
            </dl>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Simulate Income Modal */}
      <Modal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        title="Simulate Income Transaction"
        subtitle="Demonstration ledger entry only — no real money is processed"
      >
        <form onSubmit={handleRecordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Contributor / Source Name
              </label>
              <input
                type="text"
                required
                value={formState.donorName}
                onChange={(e) => setFormState({ ...formState, donorName: e.target.value })}
                placeholder="e.g. Sunday Second Service Basket"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Category
              </label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState({ ...formState, category: e.target.value as GivingCategory })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Tithe">Tithe</option>
                <option value="Offering">Offering</option>
                <option value="Building Fund">Building Fund</option>
                <option value="Missions">Missions</option>
                <option value="Benevolence">Benevolence</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Payment Method
              </label>
              <select
                value={formState.method}
                onChange={(e) =>
                  setFormState({ ...formState, method: e.target.value as PaymentMethod })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Telebirr">Telebirr</option>
                <option value="CBE Birr">CBE Birr</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Amount (ETB)
              </label>
              <input
                type="number"
                min={50}
                required
                value={formState.amount}
                onChange={(e) => setFormState({ ...formState, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Note (Optional)
              </label>
              <input
                type="text"
                value={formState.note}
                onChange={(e) => setFormState({ ...formState, note: e.target.value })}
                placeholder="Reference note"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#77827D] flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-[#087A50]" />
              Frontend demo simulation only
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRecordOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                Save Entry
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
