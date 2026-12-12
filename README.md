# Barqaror — shaxsiy moliya nazorati (Android)

## APK ni olish (GitHub orqali, kompyuterda Android Studio kerak emas)

1. **github.com** ga kiring → o'ng yuqorida **+** → **New repository**. Nomi: `barqaror`. **Private** tanlash mumkin. **Create repository**.
2. Ochilgan sahifada **"uploading an existing file"** havolasini bosing.
3. Zip arxivdan chiqarilgan `barqaror` papkasi **ichidagi barcha narsani** (papkalar bilan birga) oynaga sudrab tashlang → pastda **Commit changes**.
4. **Muhim:** `.github` papkasi yashirin bo'lgani uchun yuklanmay qolishi mumkin. Tekshiring: repozitoriyada `.github/workflows/build-apk.yml` bormi? Yo'q bo'lsa:
   **Add file → Create new file** → nomiga `.github/workflows/build-apk.yml` deb yozing → zipdagi shu fayl matnini ko'chirib qo'ying → **Commit changes**.
5. Yuqoridagi **Actions** bo'limiga o'ting. "APK yig'ish" jarayoni avtomatik boshlanadi (6–8 daqiqa). Yashil ✅ belgisi chiqsa — uni oching.
6. Pastdagi **Artifacts** qismida **Barqaror-APK** ni yuklab oling → zip ichida `Barqaror.apk`.
7. APK ni telefonga o'tkazing (Telegram "Saved Messages" orqali qulay) → oching → "Noma'lum manbalardan o'rnatish"ga ruxsat bering → **O'rnatish**.

## Yangilash
Biror faylni o'zgartirib GitHub'ga qayta yuklasangiz, yangi APK avtomatik yig'iladi. Imzo kaliti (`keystore/`) doimiy bo'lgani uchun yangi versiya eskisining ustidan o'rnatiladi va **ma'lumotlaringiz saqlanib qoladi**.

## Ma'lumotlar xavfsizligi
Barcha ma'lumotlar faqat telefonda saqlanadi. **Sozlamalar → Zaxira nusxa → Nusxa olish** orqali haftada bir marta faylni Telegram yoki Google Drive'ga saqlab qo'ying. Telefon almashsa — **Tiklash** tugmasi bilan qaytarasiz.

## Tuzilma
- `www/` — ilovaning o'zi (HTML/CSS/JS, internetsiz ishlaydi)
- `assets/` — ikonka va ochilish ekrani
- `android-res/` — bildirishnoma ikonkasi
- `keystore/` — APK imzosi (o'chirmang)
- `.github/workflows/build-apk.yml` — GitHub'da APK yig'uvchi skript
