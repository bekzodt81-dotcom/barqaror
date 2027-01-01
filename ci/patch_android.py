"""Android лойиҳасига плагин, рухсатлар ва версия рақамини қўшади (CI ичида)."""
import json, os, pathlib, re, shutil
app = json.load(open('capacitor.config.json', encoding='utf-8'))['appId']
root = pathlib.Path('android/app/src/main')
for f in pathlib.Path('android-native/java').glob('*.java'):
    shutil.copy(f, root / 'java' / app.replace('.', '/') / f.name)
man = root / 'AndroidManifest.xml'
t = man.read_text(encoding='utf-8')
PERM = ''.join(f'<uses-permission android:name="android.permission.{p}"/>\n    ' for p in ('USE_EXACT_ALARM', 'USE_BIOMETRIC', 'VIBRATE'))
PERM += '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"/>\n    '
Q = '<queries><intent><action android:name="android.media.action.IMAGE_CAPTURE"/></intent><intent><action android:name="android.intent.action.DIAL"/><data android:scheme="tel"/></intent></queries>\n    '
t = t.replace('<application', PERM + Q + '<application', 1).replace('<activity', '<activity android:screenOrientation="portrait"', 1)
t = t.replace('android:allowBackup="true"', 'android:allowBackup="false"')  # маълумот Google нусхасига тушмасин
assert 'allowBackup="false"' in t
man.write_text(t, encoding='utf-8')
g = pathlib.Path('android/app/build.gradle')
s = g.read_text(); n = os.environ.get('GITHUB_RUN_NUMBER', '1')
s = re.sub(r'versionCode \d+', f'versionCode {n}', s); s = re.sub(r'versionName "[^"]*"', f'versionName "1.0.{n}"', s)
g.write_text(s)
