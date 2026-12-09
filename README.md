# موقع Bravix | برافيكس — bravix.work

موقع ثابت (Astro) بالعربية أولاً مع نسخة إنجليزية على `/en/`، جاهز للنشر على **Cloudflare Pages**.

- نظام التصميم: [DESIGN.md](DESIGN.md) (مأخوذ من دليل هوية برافيكس الرسمي: الكحلي `#2D3243`، البرتقالي `#DE834D`، الرمادي `#F2F2F2`، وخط هاسن تونس).
- Lighthouse (جوال): الأداء 96، الوصول 100، أفضل الممارسات 100، SEO 100.

## التشغيل محلياً

يتطلب Node.js 20 أو أحدث.

```powershell
npm install
npm run dev
```

ثم افتح `http://localhost:4321`. للبناء النهائي:

```powershell
npm run build
npm run preview
```

## تعديل المحتوى (بدون لمس الكود)

| ماذا تريد أن تعدّل؟ | الملف |
|---|---|
| كل نصوص الصفحة العربية (الخدمات، الباقات، النصائح، من نحن…) | `src/i18n/ar.json` |
| النسخة الإنجليزية | `src/i18n/en.json` |
| الإيميل، رقم الواتساب، روابط إنستغرام وفيسبوك | `src/content/site.json` |
| قائمة الأعمال وتصنيفها ووصف كل صورة | `src/content/portfolio.json` |
| الألوان والخطوط والمسافات | `src/styles/tokens.css` |

> عدّل نفس العنصر في `ar.json` و`en.json` معاً حتى تبقى النسختان متطابقتين.

### إضافة عمل جديد إلى «أعمالنا»
1. ضع الصورة بصيغة JPG في `src/assets/portfolio/` باسم إنجليزي بدون مسافات، مثل `social-eid.jpg` (يُفضّل عرض 1080–1800px).
2. أضف سطراً في `src/content/portfolio.json`:
   ```json
   { "file": "social-eid", "cat": "social", "ar": "تصميم تهنئة العيد", "en": "Eid greeting design" }
   ```
   التصنيفات المتاحة: `identity` هوية، `social` سوشيال، `print` طباعة، `product` منتجات.
3. الموقع يولّد تلقائياً نسخ WebP بأحجام متعددة عند البناء.

### صور «قبل وبعد»
استبدل `src/assets/portfolio/ba-before.jpg` و`ba-after.jpg` بصورتي منتج حقيقيتين بنفس المقاس (1200×900)، ثم احذف سطر الملاحظة `baPlaceholder` من ملفي اللغة (أو اتركه فارغاً).

### فيديو العرض
الملف في `public/media/bravix-reel.mp4`. لاستبداله ضع فيديو جديداً بنفس الاسم (يُفضّل أقل من 8MB).

### إعادة تجهيز الأصول من مجلد برافيكس
السكربت `scripts/prepare-assets.mjs` يحوّل الخطوط إلى woff2، ويجهز اللوجو والفافيكون وصورة المشاركة وصور الأعمال من `G:\Bravix`:
```powershell
npm run assets
```

## النشر على Cloudflare Pages

### 1) ارفع المشروع إلى GitHub
أنشئ مستودعاً جديداً (خاصاً أو عاماً) وارفع هذا المجلد إليه (مثلاً عبر GitHub Desktop).

### 2) اربط GitHub بـ Cloudflare Pages
1. ادخل [dash.cloudflare.com](https://dash.cloudflare.com) ← **Workers & Pages** ← **Create** ← **Pages** ← **Connect to Git**.
2. اختر المستودع، ثم الإعدادات:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION` = `22`
3. اضغط **Save and Deploy**. كل `push` جديد إلى الفرع الرئيسي سيُنشر تلقائياً.

### 3) اربط الدومين `bravix.work` (المشترى من Spaceship)
**الطريقة المُوصى بها — نقل الـ DNS إلى Cloudflare:**
1. في Cloudflare: **Add a domain** ← اكتب `bravix.work` ← اختر الخطة المجانية.
2. سيعطيك Cloudflare اسمي Nameserver (مثل `xxx.ns.cloudflare.com`).
3. في Spaceship: **Domain Manager** ← `bravix.work` ← **Nameservers** ← **Custom** ← الصق الاسمين واحفظ. (قد يستغرق التفعيل من دقائق إلى 24 ساعة.)
4. بعد التفعيل: في مشروع Pages ← **Custom domains** ← **Set up a domain** ← أضف `bravix.work` ثم `www.bravix.work`. Cloudflare ينشئ السجلات وشهادة HTTPS تلقائياً.

**البديل — إبقاء الـ DNS في Spaceship:**
أضف في Spaceship سجل `CNAME` للاسم `www` يشير إلى `<اسم-المشروع>.pages.dev`، ثم أضف `www.bravix.work` في Custom domains. (الدومين الأساسي بدون www يحتاج نقل الـ Nameservers أو ميزة CNAME flattening، لذلك الطريقة الأولى أسهل.)

### 4) إيميل على الدومين مجاناً (اختياري ومُوصى به)
بعد نقل الـ DNS إلى Cloudflare:
1. **Email** ← **Email Routing** ← **Get started**.
2. أنشئ عنواناً مثل `hello@bravix.work` ووجّهه إلى `bravix.official1@gmail.com` (سيصلك إيميل تأكيد).
3. Cloudflare يضيف سجلات MX تلقائياً.
4. للرد من نفس العنوان عبر Gmail: إعدادات Gmail ← **Accounts** ← **Send mail as** (يحتاج خدمة SMTP مثل Brevo المجانية).
5. بعدها غيّر الإيميل في `src/content/site.json`.

## أشياء تحتاج تأكيدك
- [ ] **رابط فيسبوك:** وضعت `facebook.com/bravix_official` بناءً على «نفس الاسم». تأكد منه في `src/content/site.json`.
- [ ] **صور قبل/بعد حقيقية** لمنتج (الحذاء أو غيره).
- [ ] **صورة لقسم «من نحن»:** حالياً رسم خطي مبسط لشجرة دم الأخوين. يمكن استبداله بصورة مرخصة.
- [ ] **منشورات الإنستغرام الأخرى** (البروشور، الكرت، الشخصية اليمنية، العقار، الميكروفون) لم أجدها في `G:\Bravix`. أرسلها لإضافتها للأعمال. ملفات الكرت موجودة كـ PDF في `G:\Bravix\card` ويمكن تحويلها.
- [ ] **آراء العملاء:** لا يوجد قسم آراء حالياً، لأننا لا نعرض آراء غير حقيقية. أضفه عند توفر آراء فعلية.
- [ ] **رخصة خط هاسن تونس:** مستضاف من الخطوط المثبتة على جهازك. تأكد أن رخصته تسمح بالاستخدام على الويب، أو استبدله بـ Cairo أو Tajawal من Google Fonts.

## هيكل المشروع
```
src/
  components/  Header, Hero, ServiceStrip, Services, Portfolio, BeforeAfter, Packages,
               WhyUs, Process, Tips, About, CTA, Contact, Footer, WhatsAppFab, Icon, HomePage
  content/     site.json, portfolio.json
  i18n/        ar.json, en.json
  layouts/     BaseLayout.astro  (SEO, hreflang, Open Graph, JSON-LD)
  pages/       index.astro, en/index.astro, 404.astro
  styles/      tokens.css, global.css
  assets/      portfolio/ (صور الأعمال), brand/
public/
  fonts/, media/, logo*.webp|png, favicon, og-image.png, robots.txt, sitemap.xml, _headers
scripts/
  prepare-assets.mjs
```

## ملاحظات
- نموذج التواصل لا يحتاج سيرفر: يفتح واتساب برسالة مركّبة من الحقول. لاستقبال الرسائل بالإيميل أيضاً، يمكن لاحقاً ربطه بـ Web3Forms (مفتاح مجاني).
- كل الحركات تتوقف تلقائياً لمن فعّل «تقليل الحركة» في جهازه.
- إذا أضفت صفحة جديدة، أضفها إلى `public/sitemap.xml`.
