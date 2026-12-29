"""Экран тик ҳолатда, тизим ранглари дастурга мос."""
import pathlib, re
r = pathlib.Path('android/app/src/main')
m = r / 'AndroidManifest.xml'; t = m.read_text(encoding='utf-8')
if 'screenOrientation' not in t: t = t.replace('android:name=".MainActivity"', 'android:name=".MainActivity" android:screenOrientation="portrait"', 1)
m.write_text(t, encoding='utf-8')
s = r / 'res/values/styles.xml'; t = s.read_text(encoding='utf-8')
t = re.sub(r'(<style name="AppTheme.NoActionBar"[^>]*>)', r'\1<item name="android:statusBarColor">#ffffff</item><item name="android:windowLightStatusBar">true</item><item name="android:navigationBarColor">#ffffff</item>', t, count=1)
s.write_text(t, encoding='utf-8')
print('patched')
t = m.read_text(encoding='utf-8')
if '<queries>' not in t: t = t.replace('</manifest>', '<queries><intent><action android:name="android.speech.RecognitionService"/></intent><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries></manifest>')
import json
for x in json.load(open('package.json')).get('perms', []):
    if x not in t: t = t.replace('</manifest>', f'<uses-permission android:name="android.permission.{x}"/></manifest>')
m.write_text(t, encoding='utf-8')
