"""Экран тик ҳолатда, тизим ранглари дастурга мос."""
import pathlib, re
r = pathlib.Path('android/app/src/main')
m = r / 'AndroidManifest.xml'; t = m.read_text(encoding='utf-8')
if 'screenOrientation' not in t: t = t.replace('android:name=".MainActivity"', 'android:name=".MainActivity" android:screenOrientation="portrait"', 1)
m.write_text(t, encoding='utf-8')
s = r / 'res/values/styles.xml'; t = s.read_text(encoding='utf-8')
t = re.sub(r'(<style name="AppTheme.NoActionBar"[^>]*>)', r'\1<item name="android:statusBarColor">#101418</item><item name="android:navigationBarColor">#101418</item>', t, count=1)
s.write_text(t, encoding='utf-8')
print('patched')
t = m.read_text(encoding='utf-8')
if '<queries>' not in t: t = t.replace('</manifest>', '<queries><intent><action android:name="android.speech.RecognitionService"/></intent><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries></manifest>')
import json
for x in json.load(open('package.json')).get('perms', []):
    if x not in t: t = t.replace('</manifest>', f'<uses-permission android:name="android.permission.{x}"/></manifest>')
m.write_text(t, encoding='utf-8')
import shutil
shutil.copytree('android-native/java', 'android/app/src/main/java', dirs_exist_ok=True)
t = m.read_text(encoding='utf-8')
if 'READ_EXTERNAL_STORAGE' not in t: t = t.replace('</manifest>', '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32"/></manifest>')
m.write_text(t, encoding='utf-8')
