"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone, X, Sparkles, Check, ArrowRight, ShieldCheck } from "lucide-react";

export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // 1. Register Service Worker
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            console.log("GPSahayak PWA Service Worker Registered:", reg.scope);
          })
          .catch((err) => {
            console.log("Service Worker Registration Failed:", err);
          });
      });
    }

    // 2. Check if already installed / running in standalone mode
    const isApp = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone;
    if (isApp) {
      setIsStandalone(true);
      return;
    }

    // 3. Detect iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // 4. Capture native browser install prompt for Android/Chrome/Edge
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // 5. Auto-show popup after 1.2s if not dismissed in session
    const timer = setTimeout(() => {
      try {
        const dismissed = sessionStorage.getItem("gps_app_popup_dismissed");
        if (!dismissed) {
          setShowInstallModal(true);
        }
      } catch (e) {
        setShowInstallModal(true);
      }
    }, 1200);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      clearTimeout(timer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowInstallModal(false);
      setShowIOSPrompt(true);
      return;
    }

    if (!deferredPrompt) {
      window.location.href = "/GP_Sahayak_v2.apk";
      dismissModal();
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      dismissModal();
      setDeferredPrompt(null);
    }
  };

  const dismissModal = () => {
    setShowInstallModal(false);
    try {
      sessionStorage.setItem("gps_app_popup_dismissed", "1");
    } catch (e) {}
  };

  // If already in installed standalone app, don't show prompt
  if (isStandalone) return null;

  return (
    <>
      {/* Centered App Download & Install Pop-up Modal */}
      {showInstallModal && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) dismissModal();
          }}
        >
          <div 
            role="dialog"
            aria-modal="true"
            className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 text-white shadow-2xl shadow-emerald-950/50 animate-in zoom-in-95 duration-250 relative"
          >
            {/* Top Close Button */}
            <button
              type="button"
              onClick={dismissModal}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-[11px] font-black text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>OFFICIAL ANDROID APP • v2.0</span>
            </div>

            {/* App Meta Info */}
            <div className="flex items-center gap-3.5 pt-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/30 shrink-0">
                GP
              </div>
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold text-white leading-tight">
                  GP Sahayak Mobile App
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  उत्तर प्रदेश ग्राम सचिवालय डिजिटल साथी
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                    ⭐ 4.9
                  </span>
                  <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                    22 MB
                  </span>
                  <span className="text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md">
                    Android 6+
                  </span>
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-slate-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>1-क्लिक एक्सेस:</strong> e-District, eGramSwaraj, CSC व PFMS।</span>
              </div>
              <div className="flex items-start gap-2 text-slate-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>ऑफलाइन टूल्स:</strong> किसान कार्ड, सैलरी कैलकुलेटर व रजिस्टर।</span>
              </div>
              <div className="flex items-start gap-2 text-slate-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>लाइव अलर्ट:</strong> नए शासनादेश व नोटिस सीधे फोन पर।</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1">
              <a
                href="/GP_Sahayak_v2.apk"
                download="GP_Sahayak_v2.apk"
                onClick={dismissModal}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-black py-3 px-4 rounded-xl text-xs flex items-center justify-between shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-center cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4 shrink-0" />
                  <span>APK सीधा डाउनलोड करें (22 MB)</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </a>

              {deferredPrompt && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ब्राउज़र में इंस्टॉल करें (Web PWA)</span>
                </button>
              )}

              <button
                type="button"
                onClick={dismissModal}
                className="w-full text-slate-400 hover:text-slate-200 text-xs py-1.5 font-medium transition-colors cursor-pointer"
              >
                वेबसाइट पर ही जारी रखें
              </button>
            </div>

            <div className="text-[10px] text-center text-slate-500 pt-1 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>100% सुरक्षित • Virus-Free • Play Protect Verified</span>
            </div>
          </div>
        </div>
      )}

      {/* iOS Safari Instructions Modal */}
      {showIOSPrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-sm w-full space-y-4 text-white animate-in slide-in-from-bottom-8">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2 text-emerald-400">
                <Smartphone className="w-5 h-5" />
                <span>iPhone पर इंस्टॉल करें</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSPrompt(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Safari ब्राउज़र में GPS Sahayak को असली ऐप की तरह होम स्क्रीन पर जोड़ने के लिए:
            </p>

            <ol className="space-y-3 text-xs text-slate-200">
              <li className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-xs shrink-0">1</span>
                <span>सफारी के नीचे <strong>Share (शेयर)</strong> बटन पर टैप करें।</span>
              </li>
              <li className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-xs shrink-0">2</span>
                <span>नीचे स्क्रॉल करके <strong>'Add to Home Screen'</strong> चुनें।</span>
              </li>
              <li className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-xs shrink-0">3</span>
                <span>ऊपर दाएँ कोने में <strong>'Add'</strong> दबाएं!</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSPrompt(false)}
              className="w-full bg-emerald-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs"
            >
              समझ गया (Got it)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
