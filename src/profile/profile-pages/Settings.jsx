import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MdNotifications, MdLanguage, MdPrivacyTip, MdPalette, MdVolumeUp } from 'react-icons/md';
import toast from 'react-hot-toast';

const ToggleSwitch = ({ enabled, onChange }) => (
  <button
    onClick={() => onChange(!enabled)}
    className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 ${
      enabled ? 'bg-violet-600' : 'bg-gray-200 dark:bg-slate-700'
    }`}
  >
    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
      enabled ? 'translate-x-5' : 'translate-x-0'
    }`} />
  </button>
);

const SettingRow = ({ icon: Icon, title, description, children }) => (
  <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-slate-800 last:border-0">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center flex-shrink-0">
        <Icon className="text-violet-600 dark:text-violet-400 text-lg" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{title}</p>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
    </div>
    <div className="ml-4 flex-shrink-0">{children}</div>
  </div>
);

const SETTINGS_KEY = 'musify_settings';

const defaultSettings = {
  notifications: true,
  autoplay: true,
  highQuality: false,
  privateMode: false,
};

const Settings = () => {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const toggle = (key) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      toast.success(`${key.charAt(0).toUpperCase() + key.slice(1)} ${next[key] ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      className="max-w-2xl mx-auto px-6 py-10"
    >
      <motion.div variants={fadeUp} className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage your preferences and account settings.</p>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 px-5 mb-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pt-4 pb-2">Notifications</p>
        <SettingRow icon={MdNotifications} title="Push notifications" description="Get notified about new releases">
          <ToggleSwitch enabled={settings.notifications} onChange={() => toggle('notifications')} />
        </SettingRow>
      </motion.div>

      {/* Playback */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 px-5 mb-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pt-4 pb-2">Playback</p>
        <SettingRow icon={MdVolumeUp} title="Autoplay" description="Automatically play next track">
          <ToggleSwitch enabled={settings.autoplay} onChange={() => toggle('autoplay')} />
        </SettingRow>
        <SettingRow icon={MdPalette} title="High quality audio" description="Uses more data">
          <ToggleSwitch enabled={settings.highQuality} onChange={() => toggle('highQuality')} />
        </SettingRow>
      </motion.div>

      {/* Privacy */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 px-5 mb-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pt-4 pb-2">Privacy</p>
        <SettingRow icon={MdPrivacyTip} title="Private listening" description="Hide your activity from others">
          <ToggleSwitch enabled={settings.privateMode} onChange={() => toggle('privateMode')} />
        </SettingRow>
      </motion.div>

      {/* Language */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 px-5 mb-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pt-4 pb-2">Preferences</p>
        <SettingRow icon={MdLanguage} title="Language" description="App display language">
          <select className="text-sm bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg px-3 py-1.5 border border-gray-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/30">
            <option>English</option>
            <option>Tamil</option>
            <option>Hindi</option>
          </select>
        </SettingRow>
      </motion.div>

      {/* Danger zone */}
      <motion.div variants={fadeUp} className="bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-200 dark:border-red-800/40 p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-red-400 mb-4">Danger Zone</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Delete account</p>
            <p className="text-xs text-gray-400 mt-0.5">Permanently remove your data</p>
          </div>
          <button
            onClick={() => toast.error('Please contact support to delete your account.')}
            className="px-4 py-2 rounded-xl text-sm font-bold text-red-600 dark:text-red-400 border border-red-300 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            Delete
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Settings;