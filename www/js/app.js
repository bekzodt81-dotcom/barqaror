/* Интизом — ишга тушириш */
'use strict';
function applyTheme() { document.body.classList.toggle('light', S.settings.theme === 'light'); }
(function init() {
  load(); applyTheme(); _saveHook = () => { liveTrack(); updateWidget(); }; if (S.settings.onboarded) { dayLog(); LV(); save(); }
  if (!S.settings.onboarded) { view.tab = 'today'; view.sub = 'onboard'; }
  render(); updateWidget();
  if (S.settings.onboarded) scheduleNotifications();
  let lastDay = todayStr();
  const AppP = plug('App');
  if (AppP) {
    AppP.addListener('backButton', () => { if ($('#sheet')) closeSheet(); else if (view.sub && view.sub !== 'onboard') back(); else if (view.tab !== 'today') go('today'); else AppP.minimizeApp(); });
    AppP.addListener('resume', () => { if (todayStr() !== lastDay) { lastDay = todayStr(); render(); } else if (view.sub !== 'session') render(); updateWidget(); });
  }
  setInterval(() => { if (todayStr() !== lastDay) { lastDay = todayStr(); if (!view.sub) render(); } }, 60000);
})();
