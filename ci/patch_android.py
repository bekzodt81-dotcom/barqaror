"""Android loyihasiga vidjet, ruxsatlar va ko'rinish sozlamalarini qo'shadi (CI ichida)."""
import os, pathlib, re, shutil
root = pathlib.Path('android/app/src/main')
java = root / 'java/uz/otjimaniya/app'
for f in pathlib.Path('android-native/java').glob('*.java'):
    shutil.copy(f, java / f.name)
man = root / 'AndroidManifest.xml'
t = man.read_text(encoding='utf-8')
PERM = ('<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"/>\n    '
        '<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>\n    <uses-permission android:name="android.permission.VIBRATE"/>\n    ')
REC = ('<receiver android:name=".TallyWidget" android:exported="true" android:label="Отжимания 2027">'
       '<intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter>'
       '<meta-data android:name="android.appwidget.provider" android:resource="@xml/tally_widget_info"/></receiver>')
t = t.replace('<application', PERM + '<application', 1).replace('</application>', REC + '\n    </application>', 1)
t = t.replace('<activity', '<activity android:screenOrientation="portrait"', 1)
man.write_text(t, encoding='utf-8')
g = pathlib.Path('android/app/build.gradle')
s = g.read_text(); n = os.environ.get('GITHUB_RUN_NUMBER', '1')
s = re.sub(r'versionCode \d+', f'versionCode {n}', s); s = re.sub(r'versionName "[^"]*"', f'versionName "1.0.{n}"', s)
g.write_text(s)
