"""Экран тик ҳолатда, тизим ранглари ўйинга мос."""
import pathlib, re
r = pathlib.Path('android/app/src/main')
m = r / 'AndroidManifest.xml'; t = m.read_text(encoding='utf-8')
if 'screenOrientation' not in t: t = t.replace('android:name=".MainActivity"', 'android:name=".MainActivity" android:screenOrientation="portrait"', 1)
m.write_text(t, encoding='utf-8')
s = r / 'res/values/styles.xml'; t = s.read_text(encoding='utf-8')
t = re.sub(r'(<style name="AppTheme.NoActionBar"[^>]*>)', r'\1<item name="android:statusBarColor">#1a2748</item><item name="android:navigationBarColor">#f8f1e2</item><item name="android:windowLightNavigationBar">true</item>', t, count=1)
s.write_text(t, encoding='utf-8')
print('patched')
