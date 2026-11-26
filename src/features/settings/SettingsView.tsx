import React, { useState } from 'react';
import { ChurchSettings, Language } from '@/types/index';

interface SettingsViewProps {
  settings: ChurchSettings;
  onSaveSettings: (updated: ChurchSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [form, setForm] = useState<ChurchSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-[#17251F] font-display">
          System Settings
        </h1>
        <p className="text-xs text-[#77827D] mt-0.5">
          Manage church profile, localization, service times, and privacy defaults
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E8EEE9] rounded-xl p-6 space-y-6"
      >
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[#17251F] font-display pb-2 border-b border-[#E8EEE9]">
            Church Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Church Name
              </label>
              <input
                type="text"
                required
                value={form.churchName}
                onChange={(e) => setForm({ ...form, churchName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                City / Location
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Office Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Office Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[#17251F] font-display pb-2 border-b border-[#E8EEE9]">
            Regional & Service Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Default Language
              </label>
              <select
                value={form.defaultLanguage}
                onChange={(e) =>
                  setForm({ ...form, defaultLanguage: e.target.value as Language })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="EN">English (EN)</option>
                <option value="AM">Amharic (AM)</option>
                <option value="OM">Afaan Oromo (OM)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Display Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm({ ...form, currency: e.target.value as 'ETB' | 'USD' })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="ETB">ETB (Ethiopian Birr)</option>
                <option value="USD">USD (Simulated Rate)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Sunday Service Times
              </label>
              <input
                type="text"
                value={form.sundayServiceTimes}
                onChange={(e) =>
                  setForm({ ...form, sundayServiceTimes: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#17251F] font-display pb-2 border-b border-[#E8EEE9]">
            Privacy & Receipts
          </h2>
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <span className="block text-xs font-medium text-[#17251F]">
                Generate digital receipts for member giving
              </span>
              <span className="block text-[11px] text-[#77827D]">
                Creates a downloadable reference receipt after simulated contributions
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.enableGivingReceipts}
              onChange={(e) =>
                setForm({ ...form, enableGivingReceipts: e.target.checked })
              }
              className="h-4 w-4 accent-[#087A50]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <span className="block text-xs font-medium text-[#17251F]">
                Enforce confidential prayer masking
              </span>
              <span className="block text-[11px] text-[#77827D]">
                Hides Pastoral Staff Only prayer details when previewing member roles
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.enablePrayerPrivacyMask}
              onChange={(e) =>
                setForm({ ...form, enablePrayerPrivacyMask: e.target.checked })
              }
              className="h-4 w-4 accent-[#087A50]"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-[#E8EEE9] flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
