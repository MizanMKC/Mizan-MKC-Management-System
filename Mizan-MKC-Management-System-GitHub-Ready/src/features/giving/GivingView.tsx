import React, { useState } from 'react';
import {
  HeartHandshake,
  Receipt,
  CheckCircle2,
  Smartphone,
  Building2,
  Printer,
} from 'lucide-react';
import { GivingCategory, PaymentMethod, Transaction } from '@/types/index';
import { formatCurrency } from '@/utils/index';
import { Modal } from '@/components/ui/Modal';

interface GivingViewProps {
  transactions: Transaction[];
  currency: 'ETB' | 'USD';
  onSubmitGiving: (tx: Omit<Transaction, 'id' | 'reference'>) => void;
  onNotify: (title: string, description?: string) => void;
}

const GIVING_METHODS: { id: PaymentMethod; label: string; detail: string }[] = [
  { id: 'Telebirr', label: 'Telebirr', detail: 'Instant mobile wallet demo' },
  { id: 'CBE Birr', label: 'CBE Birr', detail: 'Commercial Bank mobile demo' },
  { id: 'Bank Transfer', label: 'Bank Transfer', detail: 'Church account transfer demo' },
  { id: 'Mobile Money', label: 'Mobile Money', detail: 'Partner mobile payment demo' },
];

export const GivingView: React.FC<GivingViewProps> = ({
  transactions,
  currency,
  onSubmitGiving,
  onNotify,
}) => {
  const [category, setCategory] = useState<GivingCategory>('Tithe');
  const [method, setMethod] = useState<PaymentMethod>('Telebirr');
  const [amount, setAmount] = useState<number>(2500);
  const [donorName, setDonorName] = useState<string>('Martha Girma');
  const [note, setNote] = useState<string>('');
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);

  const memberHistory = transactions.slice(0, 6);
  const totalMemberGiven = memberHistory.reduce((s, t) => s + t.amount, 0);

  const handleGiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !donorName.trim()) return;
    onSubmitGiving({
      donorName,
      category,
      amount,
      currency: 'ETB',
      method,
      date: new Date().toISOString().slice(0, 10),
      status: 'Completed',
      note: note || `${category} via ${method} (Demo)`,
    });
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#17251F] font-display">
          Member Giving
        </h1>
        <p className="text-xs text-[#77827D] mt-0.5">
          Interactive giving simulation · No real payment processing or funds transfer occurs
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Giving Form */}
        <div className="lg:col-span-5 bg-white border border-[#E8EEE9] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#17251F] font-display">
                Simulate Contribution
              </h2>
              <p className="text-xs text-[#77827D]">
                Select category, payment channel, and amount
              </p>
            </div>
          </div>

          <form onSubmit={handleGiveSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1.5">
                Giving Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    'Tithe',
                    'Offering',
                    'Building Fund',
                    'Missions',
                    'Benevolence',
                  ] as GivingCategory[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      category === cat
                        ? 'border-[#087A50] bg-[#E9F7EF] text-[#087A50]'
                        : 'border-[#E8EEE9] text-[#17251F] hover:bg-[#F8FBF9]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1.5">
                Payment Method (Demo)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GIVING_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                      method === m.id
                        ? 'border-[#087A50] bg-[#E9F7EF]'
                        : 'border-[#E8EEE9] hover:bg-[#F8FBF9]'
                    }`}
                  >
                    {m.id === 'Bank Transfer' ? (
                      <Building2 className="w-4 h-4 text-[#087A50] shrink-0 mt-0.5" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-[#087A50] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="block text-xs font-semibold text-[#17251F]">
                        {m.label}
                      </span>
                      <span className="block text-[11px] text-[#77827D]">
                        {m.detail}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Member Name
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Amount (ETB)
                </label>
                <input
                  type="number"
                  min={50}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Optional Note
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Monthly thanksgiving offering"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[42px]"
            >
              Simulate {method} Contribution
            </button>
          </form>
        </div>

        {/* Giving Overview & History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E8EEE9] rounded-xl p-5">
              <span className="text-xs text-[#77827D]">Recent Contributions Summary</span>
              <p className="text-2xl font-bold text-[#17251F] font-display tabular-nums mt-1.5">
                {formatCurrency(totalMemberGiven, currency)}
              </p>
              <p className="text-xs text-[#087A50] mt-1 font-medium">
                {memberHistory.length} verified demo receipts
              </p>
            </div>
            <div className="bg-white border border-[#E8EEE9] rounded-xl p-5">
              <span className="text-xs text-[#77827D]">Primary Channel Used</span>
              <p className="text-2xl font-bold text-[#17251F] font-display mt-1.5">
                Telebirr & CBE Birr
              </p>
              <p className="text-xs text-[#77827D] mt-1">
                Instant digital receipt generation
              </p>
            </div>
          </div>

          <div className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b-2 border-[#BACBC0] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#17251F] font-display">
                Giving History
              </h2>
              <span className="text-xs text-[#77827D]">Select any entry to view receipt</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                    <th className="py-3 px-4">Date & Reference</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EEE9] text-xs">
                  {memberHistory.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F9FCFA]">
                      <td className="py-3 px-4 tabular-nums">
                        <p className="font-medium text-[#17251F]">{tx.date}</p>
                        <p className="text-[11px] text-[#77827D] font-mono">{tx.reference}</p>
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
                          onClick={() => setReceiptTx(tx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      <Modal
        open={Boolean(receiptTx)}
        onClose={() => setReceiptTx(null)}
        title="Giving Receipt (Demo)"
        subtitle={receiptTx ? `Reference ${receiptTx.reference}` : undefined}
      >
        {receiptTx && (
          <div className="space-y-4">
            <div className="bg-[#F8FBF9] border border-[#E8EEE9] rounded-xl p-5 text-center">
              <p className="text-xs text-[#77827D]">Contribution Amount</p>
              <p className="text-3xl font-bold text-[#087A50] font-display tabular-nums mt-1">
                {formatCurrency(receiptTx.amount, currency)}
              </p>
              <p className="text-xs text-[#17251F] font-medium mt-1">
                {receiptTx.category} · {receiptTx.method}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-b border-[#E8EEE9] py-4">
              <div>
                <dt className="text-[#77827D]">Donor</dt>
                <dd className="font-medium text-[#17251F] mt-0.5">{receiptTx.donorName}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Date</dt>
                <dd className="font-medium text-[#17251F] mt-0.5 tabular-nums">{receiptTx.date}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Reference ID</dt>
                <dd className="font-mono text-[#17251F] mt-0.5">{receiptTx.reference}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Status</dt>
                <dd className="font-semibold text-[#087A50] mt-0.5">{receiptTx.status}</dd>
              </div>
            </dl>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReceiptTx(null)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onNotify('Receipt prepared', `Demo receipt ${receiptTx.reference} ready for print.`);
                  setReceiptTx(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Download Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
