"""Компьютер учун битта файл: шрифт ва код ичига жойланади."""
import re, base64, pathlib
w = pathlib.Path('www'); css = (w / 'app.css').read_text(encoding='utf-8')
css = re.sub(r'url\((?:"|\')?(?:\./)?(f/[^)"\']+)(?:"|\')?\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((w / m[1]).read_bytes()).decode() + ')', css)
h = (w / 'index.html').read_text(encoding='utf-8'); js = (w / 'app.js').read_text(encoding='utf-8').replace('</script', '<\\/script')
h = h.replace('<link rel="stylesheet" href="app.css">', '<style>' + css + '</style>').replace('<script src="app.js"></script>', '<script>' + js + '</script>')
pathlib.Path('Ish-taqvimi.html').write_text(h, encoding='utf-8'); print(len(h))
