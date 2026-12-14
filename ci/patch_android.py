"""Android loyihasiga vidjet, ilovalar ko'rinishi va MainActivity qo'shadi (CI ichida ishlaydi)."""
import pathlib, shutil, sys
root = pathlib.Path('android/app/src/main')
mode = sys.argv[1] if len(sys.argv) > 1 else 'apply'
man = root / 'AndroidManifest.xml'
java = root / 'java/uz/intizom/app'
txt = man.read_text(encoding='utf-8')
REC = ('<!--W1--><receiver android:name=".IntizomWidget" android:exported="true" android:label="Интизом">'
       '<intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter>'
       '<meta-data android:name="android.appwidget.provider" android:resource="@xml/intizom_widget_info"/></receiver><!--W2-->')
Q = ('<queries><package android:name="uz.barqaror.app"/><package android:name="com.google.android.youtube"/>'
     '<intent><action android:name="android.intent.action.VIEW"/><data android:scheme="https"/></intent></queries>')
if mode == 'apply':
    shutil.copy(java / 'MainActivity.java', 'MainActivity.orig')
    for f in pathlib.Path('android-native/java').glob('*.java'):
        shutil.copy(f, java / f.name)
    if '<queries>' not in txt:
        txt = txt.replace('<application', Q + '\n    <application', 1)
    if '<!--W1-->' not in txt:
        txt = txt.replace('</application>', REC + '\n    </application>', 1)
    man.write_text(txt, encoding='utf-8')
    print('patched')
else:  # vidjetsiz zaxira variant
    shutil.copy('MainActivity.orig', java / 'MainActivity.java')
    (java / 'IntizomWidget.java').unlink(missing_ok=True)
    a, b = txt.find('<!--W1-->'), txt.find('<!--W2-->')
    if a >= 0 and b >= 0:
        txt = txt[:a] + txt[b + len('<!--W2-->'):]
    man.write_text(txt, encoding='utf-8')
    print('reverted widget')
