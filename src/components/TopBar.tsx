import React, { useState } from 'react';
import { Download, Copy, Check, X, Laptop, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { ActiveDrawer } from '../types';

interface TopBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  activeDrawer: ActiveDrawer;
  onSelectDrawer: (drawer: ActiveDrawer) => void;
  onCopyNote: () => void;
  copied: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  sidebarOpen,
  onToggleSidebar,
  activeDrawer,
  onSelectDrawer,
  onCopyNote,
  copied,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallModal, setShowInstallModal] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowInstallModal(true);
    }
  };

  const toggleDrawer = (drawer: ActiveDrawer) => {
    onSelectDrawer(activeDrawer === drawer ? 'none' : drawer);
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-14 flex items-center justify-between gap-8 px-4 sm:px-6 bg-[#F7F4EE]/95 dark:bg-[#141311]/95 backdrop-blur-sm border-b border-[#1C1917]/10 dark:border-[#F2EFE9]/10">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectDrawer('none')}
          className="font-display text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#115E49] dark:focus-visible:ring-[#34A885] rounded"
        >
          Lekhoni
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Workspace panels"
          className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-[#6B655E] dark:text-[#A19B92]"
        >
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              sidebarOpen
                ? 'border-[#115E49] dark:border-[#34A885] text-[#1C1917] dark:text-[#F2EFE9]'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
            }`}
          >
            Notes
          </button>
          <button
            type="button"
            onClick={() => toggleDrawer('polish')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeDrawer === 'polish'
                ? 'border-[#115E49] dark:border-[#34A885] text-[#1C1917] dark:text-[#F2EFE9]'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
            }`}
          >
            Polish
          </button>
          <button
            type="button"
            onClick={() => toggleDrawer('guide')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeDrawer === 'guide'
                ? 'border-[#115E49] dark:border-[#34A885] text-[#1C1917] dark:text-[#F2EFE9]'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
            }`}
          >
            Guide
          </button>
          <button
            type="button"
            onClick={() => toggleDrawer('export')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeDrawer === 'export'
                ? 'border-[#115E49] dark:border-[#34A885] text-[#1C1917] dark:text-[#F2EFE9]'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
            }`}
          >
            Export
          </button>
        </nav>

        {/* Zone 3: Single primary action (Install App CTA when in browser, Copy Text when standalone) */}
        <div className="flex items-center shrink-0">
          {!isInstalled ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#115E49]"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Install App</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCopyNote}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#115E49]"
            >
              {copied ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Guided Laptop & iOS PWA Installation Modal */}
      {showInstallModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
          onClick={() => setShowInstallModal(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/12 dark:border-[#F2EFE9]/12 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="install-modal-title"
                className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]"
              >
                Install Lekhoni on Your Device
              </h2>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-lg text-[#6B655E] hover:text-[#1C1917] dark:text-[#A19B92] dark:hover:text-[#F2EFE9] hover:bg-[#F7F4EE] dark:hover:bg-[#26231F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-[#6B655E] dark:text-[#A19B92]">
              Install Lekhoni as a standalone desktop app so you can launch it directly from your laptop taskbar or Dock—with offline Bengali phonetic typing built in.
            </p>

            <div className="mt-5 space-y-4 text-sm text-[#1C1917] dark:text-[#F2EFE9]">
              <div className="p-3.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
                <div className="flex items-center gap-2 font-medium">
                  <Laptop className="w-4 h-4 text-[#115E49] dark:text-[#34A885]" aria-hidden="true" />
                  <span>Laptop (Chrome, Edge, Brave)</span>
                </div>
                <ol className="mt-2 space-y-1 text-xs leading-relaxed text-[#6B655E] dark:text-[#A19B92] list-decimal list-inside">
                  <li>Open this app in its own browser tab (if viewing inside a preview frame).</li>
                  <li>Click the <strong>Install</strong> icon at the right side of the address bar, or open the browser menu and select <strong>Install Lekhoni</strong>.</li>
                </ol>
              </div>

              {isIOS || true ? (
                <div className="p-3.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
                  <div className="flex items-center gap-2 font-medium">
                    <Smartphone className="w-4 h-4 text-[#115E49] dark:text-[#34A885]" aria-hidden="true" />
                    <span>Safari (Mac / iPhone / iPad)</span>
                  </div>
                  <ol className="mt-2 space-y-1 text-xs leading-relaxed text-[#6B655E] dark:text-[#A19B92] list-decimal list-inside">
                    <li>Click or tap the <strong>Share</strong> button in Safari.</li>
                    <li>Select <strong>Add to Dock</strong> (macOS) or <strong>Add to Home Screen</strong> (iOS).</li>
                  </ol>
                </div>
              ) : null}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
