"""Android лойиҳасига плагин, рухсатлар ва версия рақамини қўшади (CI ичида)."""
import json, os, pathlib, re, shutil
app = json.load(open('capacitor.config.json', encoding='utf-8'))['appId']
root = pathlib.Path('android/app/src/main')
for f in pathlib.Path('android-native/java').glob('*.java'):
    shutil.copy(f, root / 'java' / app.replace('.', '/') / f.name)
man = root / 'AndroidManifest.xml'
t = man.read_text(encoding='utf-8')
PERM = ''.join(f'<uses-permission android:name="android.permission.{p}"/>\n    ' for p in ('USE_EXACT_ALARM', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MICROPHONE', 'VIBRATE'))
PERM += '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"/>\n    '
SVC = '<service android:name=".RecService" android:exported="false" android:foregroundServiceType="microphone"/>\n    '
t = t.replace('<application', PERM + '<application android:largeHeap="true"', 1).replace('</application>', SVC + '</application>', 1).replace('android:allowBackup="true"', 'android:allowBackup="false"').replace('<activity', '<activity android:screenOrientation="portrait"', 1)
man.write_text(t, encoding='utf-8')
g = pathlib.Path('android/app/build.gradle')
s = g.read_text(); n = os.environ.get('GITHUB_RUN_NUMBER', '1')
s = re.sub(r'versionCode \d+', f'versionCode {n}', s); s = re.sub(r'versionName "[^"]*"', f'versionName "1.0.{n}"', s)
g.write_text(s)
