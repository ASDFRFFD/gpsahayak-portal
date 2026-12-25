/* Isolated Opening Announcement Popup — CM Kamal Yojana ₹10,000 PFMS Status Check
   - Independent enable/disable config via window.CK_PFMS_POPUP_CONFIG
   - Scoped CSS (.ckps-*) only; zero interference with global styles or existing modals
   - Appears 1s after website opens, once per browser session (sessionStorage)
*/
(function () {
  'use strict';

  var cfg = Object.assign({
    enabled: true,
    delayMs: 1000,
    sessionKey: 'gpsahayak_cmkamal_status_modal_v2',
    officialStatusUrl: 'https://cmkamal.up.gov.in/Status.aspx',
    pfmsUrl: 'https://pfms.gov.in/SitePages/DBT_StatusTracker.aspx',
    guideUrl: '/cm-kamal-yojana/payment-status/'
  }, window.CK_PFMS_POPUP_CONFIG || {});

  window.CK_PFMS_POPUP_CONFIG = cfg;

  if (!cfg.enabled) return;

  // Never display on the new payment status page itself
  var path = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
  if (path.indexOf('/cm-kamal-yojana/payment-status') !== -1) return;

  // Show once per browser session
  try {
    if (window.sessionStorage && window.sessionStorage.getItem(cfg.sessionKey) === '1') return;
  } catch (e) {}

  function injectStyles() {
    if (document.getElementById('ckps-popup-styles')) return;
    var css = [
      '.ckps-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(15,23,42,0.56);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .26s ease,visibility .26s ease;font-family:"Noto Sans Devanagari","Poppins","Hind",system-ui,-apple-system,sans-serif;}',
      '.ckps-overlay.ckps-open{opacity:1;visibility:visible;}',
      '.ckps-modal{position:relative;width:100%;max-width:420px;background:#ffffff;color:#0f2942;border-radius:20px;box-shadow:0 24px 60px rgba(15,41,66,0.28),0 2px 10px rgba(15,41,66,0.08);border:1px solid rgba(226,232,240,0.95);padding:24px 22px 20px;transform:scale(0.93) translateY(8px);transition:transform .28s cubic-bezier(.16,1,.3,1);overflow:hidden;text-align:center;box-sizing:border-box;}',
      '.ckps-overlay.ckps-open .ckps-modal{transform:scale(1) translateY(0);}',
      '.ckps-modal::before{content:"";position:absolute;top:0;left:0;right:0;height:5px;background:linear-gradient(90deg,#ec4899 0%,#0f2942 50%,#10b981 100%);}',
      '.ckps-close{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:50%;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:16px;font-weight:700;line-height:1;cursor:pointer;display:grid;place-items:center;transition:background .15s,color .15s;}',
      '.ckps-close:hover,.ckps-close:focus-visible{background:#0f2942;color:#ffffff;outline:2px solid #059669;outline-offset:2px;}',
      '.ckps-lotus-wrap{width:58px;height:58px;margin:2px auto 12px;border-radius:16px;background:linear-gradient(135deg,#fdf2f8 0%,#ecfdf5 100%);border:1px solid #fbcfe8;display:grid;place-items:center;box-shadow:0 6px 16px rgba(236,72,153,0.12);}',
      '.ckps-title{margin:0 0 8px;font-size:21px;font-weight:800;color:#0f2942;line-height:1.3;letter-spacing:-0.01em;}',
      '.ckps-badge{display:inline-block;padding:5px 14px;border-radius:999px;background:linear-gradient(90deg,#ecfdf5 0%,#fdf2f8 100%);border:1px solid #a7f3d0;color:#065f46;font-size:14px;font-weight:800;margin-bottom:10px;}',
      '.ckps-sub{margin:0 0 6px;font-size:17px;font-weight:700;color:#0f2942;line-height:1.38;}',
      '.ckps-desc{margin:0 0 18px;font-size:14px;font-weight:500;color:#475569;line-height:1.55;}',
      '.ckps-actions{display:flex;flex-direction:column;gap:10px;}',
      '.ckps-btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;padding:13px 16px;border-radius:12px;background:linear-gradient(135deg,#059669 0%,#10b981 100%);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;border:none;cursor:pointer;box-shadow:0 8px 20px rgba(5,150,105,0.24);transition:transform .15s,box-shadow .15s;box-sizing:border-box;}',
      '.ckps-btn-primary:hover,.ckps-btn-primary:focus-visible{transform:translateY(-1px);box-shadow:0 10px 24px rgba(5,150,105,0.34);outline:2px solid #0f2942;outline-offset:2px;}',
      '.ckps-btn-secondary{display:inline-flex;align-items:center;justify-content:center;width:100%;padding:11px 16px;border-radius:12px;background:#f8fafc;color:#0f2942;border:1.5px solid #cbd5e1;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer;transition:border-color .15s,background .15s;box-sizing:border-box;}',
      '.ckps-btn-secondary:hover,.ckps-btn-secondary:focus-visible{border-color:#0f2942;background:#f1f5f9;outline:2px solid #059669;outline-offset:2px;}',
      '.ckps-btn-dismiss{background:transparent;border:none;color:#64748b;font-family:inherit;font-size:13.5px;font-weight:600;padding:6px 12px;margin:2px auto 0;cursor:pointer;border-radius:8px;}',
      '.ckps-btn-dismiss:hover,.ckps-btn-dismiss:focus-visible{color:#0f2942;background:#f1f5f9;outline:2px solid #0f2942;}',
      '@media (max-width:420px){.ckps-modal{padding:22px 16px 16px;border-radius:18px;}.ckps-title{font-size:19px;}.ckps-sub{font-size:15.5px;}}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'ckps-popup-styles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function createPopup() {
    if (document.getElementById('ckpsPopupOverlay')) return;
    injectStyles();

    var prevFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.id = 'ckpsPopupOverlay';
    overlay.className = 'ckps-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ckpsTitle');

    overlay.innerHTML =
      '<div class="ckps-modal">' +
        '<button type="button" class="ckps-close" id="ckpsCloseBtn" aria-label="बंद करें">✕</button>' +
        '<div class="ckps-lotus-wrap" aria-hidden="true">' +
          '<svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M32 10C26 20 24 30 32 42C40 30 38 20 32 10Z" fill="#EC4899"/>' +
            '<path d="M32 42C22 36 14 26 16 17C24 20 29 29 32 42Z" fill="#F472B6"/>' +
            '<path d="M32 42C42 36 50 26 48 17C40 20 35 29 32 42Z" fill="#F472B6"/>' +
            '<path d="M32 44C18 44 8 36 8 27C17 28 25 34 32 44Z" fill="#F9A8D4"/>' +
            '<path d="M32 44C46 44 56 36 56 27C47 28 39 34 32 44Z" fill="#F9A8D4"/>' +
            '<path d="M18 49C25 53 39 53 46 49" stroke="#059669" stroke-width="3.2" stroke-linecap="round"/>' +
          '</svg>' +
        '</div>' +
        '<h2 class="ckps-title" id="ckpsTitle">मुख्यमंत्री कमल योजना</h2>' +
        '<div class="ckps-badge">नया अपडेट • स्टेटस पोर्टल लाइव</div>' +
        '<p class="ckps-sub">अपनी आवेदन व भुगतान स्थिति चेक करें</p>' +
        '<p class="ckps-desc">आवेदन संख्या या मोबाइल नंबर से सीधे आधिकारिक पोर्टल पर स्थिति देखें — PFMS गाइड भी उपलब्ध है।</p>' +
        '<div class="ckps-actions">' +
          '<a class="ckps-btn-primary" id="ckpsPrimaryBtn" href="' + cfg.officialStatusUrl + '" target="_blank" rel="noopener noreferrer">आधिकारिक स्टेटस चेक करें →</a>' +
          '<a class="ckps-btn-secondary" id="ckpsGuideBtn" href="' + cfg.guideUrl + '">पूरी प्रक्रिया व PFMS ₹10,000 स्टेटस देखें</a>' +
          '<button type="button" class="ckps-btn-dismiss" id="ckpsDismissBtn">अभी नहीं</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    var closeBtn = document.getElementById('ckpsCloseBtn');
    var primaryBtn = document.getElementById('ckpsPrimaryBtn');
    var dismissBtn = document.getElementById('ckpsDismissBtn');

    function markSeen() {
      try {
        if (window.sessionStorage) window.sessionStorage.setItem(cfg.sessionKey, '1');
      } catch (e) {}
    }

    function closeModal() {
      markSeen();
      overlay.classList.remove('ckps-open');
      document.removeEventListener('keydown', onKeyDown, true);
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (prevFocus && typeof prevFocus.focus === 'function') {
          try { prevFocus.focus(); } catch (e) {}
        }
      }, 240);
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          overlay.querySelectorAll('a[href], button:not([disabled])')
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    closeBtn.addEventListener('click', closeModal);
    dismissBtn.addEventListener('click', closeModal);
    primaryBtn.addEventListener('click', markSeen);
    document.getElementById('ckpsGuideBtn').addEventListener('click', markSeen);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', onKeyDown, true);

    requestAnimationFrame(function () {
      overlay.classList.add('ckps-open');
      try { primaryBtn.focus({ preventScroll: true }); } catch (e) {}
    });
  }

  function schedulePopup() {
    setTimeout(createPopup, cfg.delayMs);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedulePopup);
  } else {
    schedulePopup();
  }
})();
