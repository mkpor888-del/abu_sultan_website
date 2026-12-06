from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[2]
FB='https://www.facebook.com/profile.php?id=61597164837759'
MAP='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3811275.856378721!2d43.86565001930598!3d21.114596219673015!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xa05290b8afc3cc73%3A0x93263e5db04028fe!2z2LTYsdin2KEg2YXZg9mK2YHYp9iqINmF2LPYqti52YXZhNipINmI2YXYt9in2KjYriDYqNis2K_YqSAtINij2KjZiCDYs9mE2LfYp9mG!5e0!3m2!1sar!2s!4v1796505087656!5m2!1sar!2s'

# Header: remove Facebook and telephone actions from the navigation header; the social action is moved into the home hero.
for p in ROOT.rglob('*.html'):
    s=p.read_text(encoding='utf-8')
    s=re.sub(r'<a[^>]*class="header-social-link"[^>]*>.*?</a>', '', s, flags=re.S)
    s=re.sub(r'<a[^>]*class="header-phone btn-primary-cta"[^>]*>.*?</a>', '', s, flags=re.S)
    p.write_text(s,encoding='utf-8')

# Home page: redesign the hero actions and exact 4 proof points; benefits order and wording.
p=ROOT/'index.html'; s=p.read_text(encoding='utf-8')
s=s.replace('<a class="btn btn-secondary-call" data-secondary-phone="true" href="tel:+966561353425">\n<i aria-hidden="true" class="fas fa-phone-alt"></i>\n<span>اتصال إضافي: 0561353425</span>\n</a>', '')
needle='''<a class="btn btn-whatsapp" data-whatsapp-link="" href="https://wa.me/966540659923" rel="noopener noreferrer" target="_blank">\n<i aria-hidden="true" class="fab fa-whatsapp"></i>\n<span>تواصل عبر واتساب</span>\n</a>'''
replacement=needle+f'''\n<a class="btn btn-facebook-hero" href="{FB}" rel="noopener noreferrer" target="_blank" aria-label="تابع أبو سلطان على فيسبوك">\n<i aria-hidden="true" class="fab fa-facebook-f"></i><span>فيسبوك</span>\n</a>'''
s=s.replace(needle,replacement)
# Four feature proof points
s=re.sub(r'<div class="hero-features">.*?</div>\s*</div>\s*<div class="hero-image">', '''<div class="hero-features" aria-label="مزايا الخدمة">
<div class="hero-feature"><i aria-hidden="true" class="fas fa-shield-halved"></i><span>عقد موثوق</span></div>
<div class="hero-feature"><i aria-hidden="true" class="fas fa-money-bill-wave"></i><span>دفع فوري</span></div>
<div class="hero-feature"><i aria-hidden="true" class="fas fa-truck-fast"></i><span>نقل مجاني</span></div>
<div class="hero-feature"><i aria-hidden="true" class="fas fa-scale-balanced"></i><span>توزين دقيق</span></div>
</div>
</div>
<div class="hero-image">''', s, count=1, flags=re.S)
s=s.replace('src="/assets/images/abu-sultan-used-ac-scrap-buying.webp"', 'src="/assets/images/hero-used-ac-warehouse.png"')
s=s.replace('alt="مجموعة من المكيفات والمعادن والسكراب والأجهزة والمعدات التي يشتريها أبو سلطان"', 'alt="مجموعة مكيفات مستعملة ووحدات تكييف خارجية داخل مستودع"')
# Replace benefit cards as one exact block, preserving semantic section.
start=s.find('<div class="benefits-grid">')
end=s.find('</div></div></section><section aria-labelledby="services-title"', start)
if start!=-1 and end!=-1:
    cards='''<div class="benefits-grid">
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-scale-balanced"></i></div><h3>توزين دقيق</h3><p>وزن آمن وشفاف بأعلى درجات الدقة.</p></article>
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-recycle"></i></div><h3>فرز السكراب المختلط</h3><p>نفرز المواد المختلطة باحترافية عالية.</p></article>
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-boxes-stacked"></i></div><h3>كميات صغيرة وكبيرة</h3><p>نستقبل جميع الكميات للأفراد والمنشآت.</p></article>
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-users"></i></div><h3>بدون وسطاء</h3><p>تعامل مباشر وواضح من البداية حتى الاتفاق.</p></article>
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-money-bill-wave"></i></div><h3>دفع كاش فوري</h3><p>نقدًا بعد الاستلام وإتمام الاتفاق.</p></article>
<article class="benefit-card"><div class="benefit-icon"><i aria-hidden="true" class="fas fa-truck-fast"></i></div><h3>الفك والتحميل والنقل مجانًا</h3><p>نتولى الفك والتحميل والنقل حسب تنسيق الطلب.</p></article>
</div>'''
    s=s[:start]+cards+s[end+len('</div>'):]
# Use exact supplied map embed on homepage.
iframe=f'<iframe allowfullscreen class="page-map" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="{MAP}" title="موقع نشاط أبو سلطان على خرائط Google"></iframe>'
s=re.sub(r'<iframe[^>]*class="page-map"[^>]*>\s*</iframe>', iframe, s, count=1, flags=re.S)
s=s.replace('الخريطة المضمنة تعرض جدة بشكل عام وليست عنواناً\n                                    لاستقبال العملاء.', 'الخريطة المضمنة تعرض موقع النشاط الذي زودتنا به الشركة.')
p.write_text(s,encoding='utf-8')

# Standalone contact page: show exact same map and business-location details.
p=ROOT/'contact.html'; s=p.read_text(encoding='utf-8')
if 'contact-business-map' not in s:
    insertion=f'''<section class="contact-map-section"><div class="container"><div class="section-heading"><h2>موقع النشاط على الخريطة</h2><p>حراج الصواريخ – سوق الصقر، جنوب جدة</p></div><div class="google-map-wrapper"><iframe class="page-map" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="{MAP}" title="موقع نشاط أبو سلطان على خرائط Google"></iframe></div></div></section>'''
    s=s.replace('</main>', insertion+'\n</main>')
p.write_text(s,encoding='utf-8')

# Make viewport consistent on all pages.
for p in ROOT.rglob('*.html'):
    s=p.read_text(encoding='utf-8')
    if not re.search(r'<meta\s+name=["\']viewport',s,re.I):
        s=s.replace('<head>', '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',1)
    p.write_text(s,encoding='utf-8')
