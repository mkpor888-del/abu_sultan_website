#!/usr/bin/env python3
"""Synchronize the shared header/footer into deployed HTML files.
Run from project root: python project-source/tools/sync_layout.py
Requires: beautifulsoup4 (pip install beautifulsoup4).
"""
from pathlib import Path
from bs4 import BeautifulSoup
root = Path(__file__).resolve().parents[2]
header = (root / "project-source/components/header.html").read_text(encoding="utf-8")
footer = (root / "project-source/components/footer.html").read_text(encoding="utf-8")
for page in root.rglob("*.html"):
    if "project-source" in page.parts:
        continue
    soup = BeautifulSoup(page.read_text(encoding="utf-8"), "html.parser")
    if page.name == "404.html" or soup.find("meta", attrs={"http-equiv": "refresh"}):
        continue
    old_header = soup.find("header", id="header") or soup.find("header", class_="header")
    if old_header:
        old_header.decompose()
    for node in soup.select(".skip-link, #progressBar, .contact-dock, .float, #mobileOverlay, #mobileSidebar, .header-trust-strip, .secondary-nav-shell"):
        node.decompose()
    old_footer = soup.find("footer", class_="footer")
    if old_footer:
        old_footer.decompose()
    for node in list(soup.find_all("script", src=True)):
        if "site.js" in node.get("src", ""):
            node.decompose()
    body = soup.body
    body.insert(0, BeautifulSoup(header, "html.parser"))
    if page.name == "index.html" and page.parent == root:
        home_trust = BeautifulSoup("""<div aria-label="مزايا أبو سلطان" class="header-trust-strip home-only-trust"><div class="container header-trust-inner"><span class="header-trust-item"><i class="fas fa-truck-fast" aria-hidden="true"></i> الفك والتحميل والنقل مجانًا</span><span class="header-trust-item"><i class="fas fa-money-bill-wave" aria-hidden="true"></i> دفع كاش فوري</span><span class="header-trust-item"><i class="fas fa-handshake" aria-hidden="true"></i> بدون وسطاء</span><span class="header-trust-item"><i class="fas fa-boxes-stacked" aria-hidden="true"></i> كميات صغيرة وكبيرة</span><span class="header-trust-item"><i class="fas fa-scale-balanced" aria-hidden="true"></i> توزين دقيق</span></div></div>""", "html.parser")
        header_node = body.find("header", id="header")
        if header_node:
            header_node.insert_after(home_trust)
    body.append(BeautifulSoup(footer, "html.parser"))
    body.append(BeautifulSoup('<script src="/assets/js/site.js" defer></script>', "html.parser"))
    page.write_text(str(soup), encoding="utf-8")
print("تم تحديث الرأس والتذييل المشتركين.")
