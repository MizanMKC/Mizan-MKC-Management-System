import React, { useMemo, useState } from 'react';
import {
  Lock,
  Plus,
  Eye,
  ShieldCheck,
  CheckCircle2,
  HandHeart,
} from 'lucide-react';
import {
  PrayerRequest,
  PrayerStatus,
  PrayerVisibility,
  Role,
} from '@/types/index';
import { Modal } from '@/components/ui/Modal';
import { canViewMinistryPrayers, canViewPastoralPrayers } from '@/utils/index';

interface PrayerRequestsViewProps {
  requests: PrayerRequest[];
  role: Role;
  onAddRequest: (req: Omit<PrayerRequest, 'id'>) => void;
  onUpdateStatus: (id: string, status: PrayerStatus) => void;
}

export const PrayerRequestsView: React.FC<PrayerRequestsViewProps> = ({
  requests,
  role,
  onAddRequest,
  onUpdateStatus,
}) => {
  const [visibilityFilter, setVisibilityFilter] = useState<'All' | PrayerVisibility>('All');
  const [selectedReq, setSelectedReq] = useState<PrayerRequest | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  const [formState, setFormState] = useState({
    requesterName: '',
    isAnonymous: false,
    title: '',
    details: '',
    visibility: 'Congregation' as PrayerVisibility,
    category: 'Healing' as PrayerRequest['category'],
  });

  const canSeePastoral = canViewPastoralPrayers(role);
  const canSeeMinistry = canViewMinistryPrayers(role);

  const isRestrictedForRole = (req: PrayerRequest): boolean => {
    if (req.visibility === 'Pastoral Staff Only' && !canSeePastoral) return true;
    if (req.visibility === 'Ministry Leaders' && !canSeeMinistry) return true;
    return false;
  };

  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) => visibilityFilter === 'All' || r.visibility === visibilityFilter
    );
  }, [requests, visibilityFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    onAddRequest({
      requesterName: formState.isAnonymous
        ? 'Anonymous Member'
        : formState.requesterName || 'Church Member',
      isAnonymous: formState.isAnonymous,
      title: formState.title,
      details: formState.details,
      date: new Date().toISOString().slice(0, 10),
      visibility: formState.visibility,
      status: 'Pending',
      category: formState.category,
    });
    setFormState({
      requesterName: '',
      isAnonymous: false,
      title: '',
      details: '',
      visibility: 'Congregation',
      category: 'Healing',
    });
    setSubmitOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Prayer Requests
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5">
            Privacy-conscious pastoral care · Confidential items are access-restricted by role
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
        >
          <Plus className="w-3.5 h-3.5" />
          Submit Prayer Request
        </button>
      </div>

      {/* Privacy Banner + Filter */}
      <div className="bg-white border border-[#E8EEE9] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-[#17251F]">
          <ShieldCheck className="w-4 h-4 text-[#087A50] shrink-0" />
          <span>
            Active role: <strong>{role}</strong> ·{' '}
            {canSeePastoral
              ? 'Authorized to view Pastoral Staff Only confidential requests.'
              : 'Confidential Pastoral Staff Only requests are masked for member privacy.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
          {(
            [
              'All',
              'Congregation',
              'Ministry Leaders',
              'Pastoral Staff Only',
            ] as const
          ).map((vis) => (
            <button
              key={vis}
              type="button"
              onClick={() => setVisibilityFilter(vis)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                visibilityFilter === vis
                  ? 'bg-white text-[#17251F] shadow-xs'
                  : 'text-[#77827D] hover:text-[#17251F]'
              }`}
            >
              {vis}
            </button>
          ))}
        </div>
      </div>

      {/* Prayer List */}
      <div className="space-y-3">
        {filteredRequests.map((req) => {
          const restricted = isRestrictedForRole(req);
          return (
            <div
              key={req.id}
              className="bg-white border border-[#E8EEE9] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#77827D] tabular-nums">
                  <span>{req.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{req.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      req.visibility === 'Pastoral Staff Only'
                        ? 'text-amber-700'
                        : 'text-[#087A50]'
                    }`}
                  >
                    {req.visibility === 'Pastoral Staff Only' && (
                      <Lock className="w-3 h-3" />
                    )}
                    {req.visibility}
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-[#17251F]">
                  {restricted ? 'Confidential Pastoral Care Request' : req.title}
                </h2>

                <p className="text-xs text-[#77827D]">
                  {restricted
                    ? 'Details hidden — restricted to Senior Pastor & Pastoral Council.'
                    : `Requested by ${req.requesterName} · ${req.details}`}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-xs font-semibold ${
                    req.status === 'Answered'
                      ? 'text-[#087A50]'
                      : req.status === 'Praying'
                        ? 'text-[#16A36A]'
                        : 'text-amber-700'
                  }`}
                >
                  {req.status}
                </span>

                {!restricted ? (
                  <button
                    type="button"
                    onClick={() => setSelectedReq(req)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#087A50]" />
                    View Details
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FBF9] border border-[#E8EEE9] text-xs text-[#77827D]">
                    <Lock className="w-3.5 h-3.5" />
                    Access Restricted
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* View Prayer Details Modal */}
      <Modal
        open={Boolean(selectedReq)}
        onClose={() => setSelectedReq(null)}
        title="Prayer Request Details"
        subtitle={
          selectedReq
            ? `${selectedReq.date} · ${selectedReq.visibility}`
            : undefined
        }
      >
        {selectedReq && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#17251F] font-display">
                {selectedReq.title}
              </h3>
              <p className="text-xs text-[#77827D] mt-1">
                From: {selectedReq.requesterName} · Category: {selectedReq.category}
              </p>
            </div>

            <p className="text-sm text-[#17251F] leading-relaxed bg-[#F8FBF9] border border-[#E8EEE9] rounded-lg p-4">
              {selectedReq.details}
            </p>

            <div className="pt-3 border-t border-[#E8EEE9] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#77827D]">
                Current Status: <strong className="text-[#17251F]">{selectedReq.status}</strong>
              </span>

              <div className="flex items-center gap-2">
                {canSeeMinistry && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selectedReq.id, 'Praying');
                        setSelectedReq({ ...selectedReq, status: 'Praying' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#087A50] text-xs font-semibold text-[#087A50] hover:bg-[#E9F7EF] cursor-pointer"
                    >
                      <HandHeart className="w-3.5 h-3.5" />
                      Mark Praying
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selectedReq.id, 'Answered');
                        setSelectedReq({ ...selectedReq, status: 'Answered' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Answered
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Prayer Request Modal */}
      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit Prayer Request"
        subtitle="Choose who can view this prayer request"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Request Title
            </label>
            <input
              type="text"
              required
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
              placeholder="Short summary of your prayer need"
              className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Category
              </label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    category: e.target.value as PrayerRequest['category'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Healing">Healing</option>
                <option value="Family">Family</option>
                <option value="Guidance">Guidance</option>
                <option value="Thanksgiving">Thanksgiving</option>
                <option value="Provision">Provision</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Privacy / Visibility
              </label>
              <select
                value={formState.visibility}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    visibility: e.target.value as PrayerVisibility,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Congregation">Congregation</option>
                <option value="Ministry Leaders">Ministry Leaders</option>
                <option value="Pastoral Staff Only">Pastoral Staff Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs text-[#17251F] cursor-pointer mb-2">
              <input
                type="checkbox"
                checked={formState.isAnonymous}
                onChange={(e) =>
                  setFormState({ ...formState, isAnonymous: e.target.checked })
                }
                className="rounded border-[#E8EEE9] text-[#087A50]"
              />
              Submit anonymously
            </label>

            {!formState.isAnonymous && (
              <input
                type="text"
                value={formState.requesterName}
                onChange={(e) =>
                  setFormState({ ...formState, requesterName: e.target.value })
                }
                placeholder="Your name"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Prayer Details
            </label>
            <textarea
              rows={3}
              required
              value={formState.details}
              onChange={(e) => setFormState({ ...formState, details: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubmitOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
