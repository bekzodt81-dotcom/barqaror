/* Ishga tushirish */
'use strict';
load();
document.addEventListener('DOMContentLoaded', () => {
  render();
  if (S.settings.pin) lockScreen('unlock');
  if (!S.settings.onboarded) setTimeout(openOnboarding, 300);
  // kursni kuniga bir marta yangilash
  if (S.settings.rateDate !== todayStr() && navigator.onLine !== false) fetchRate(true).then(v => { if (v) render(); });
  scheduleNotifications();
  // istak taymerlarini yangilash
  setInterval(() => { if (route === 'wishes' && !$('#ov')) render(); }, 60000);
  // Android "orqaga" tugmasi
  if (isNative) { const A = plug('App'); if (A) A.addListener('backButton', () => { if ($('#ov')) closeSheet(); else if (route !== 'home') { MAIN.includes(route) ? go('home') : back(); } else A.minimizeApp(); });
    if (A) A.addListener('resume', () => { if (S.settings.pin && !$('#lock')) lockScreen('unlock'); render(); }); }
});
