"""Rebuild index.html from the files in src/. Run: python3 build.py"""
import pathlib
s = pathlib.Path("src")
css = (s / "style.css").read_text()
js = "".join((s / f).read_text() + "\n" for f in ["core.js", "user.js", "admin.js", "boot.js"])
js = js.replace("__EMBLEM__", (s / "emblem.b64").read_text()).replace("__FULL__", (s / "full.b64").read_text())
html = (s / "shell.html").read_text().replace("/*CSS*/", css).replace("/*JS*/", js)
pathlib.Path("index.html").write_text(html)
print("index.html rebuilt")
