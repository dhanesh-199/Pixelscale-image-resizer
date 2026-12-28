# PixelScale – Image Resizer & Optimization SaaS

A responsive, browser-native image resizing and optimization platform built with React, TypeScript, Tailwind CSS, Express, and Firebase.

## Key Features
- **11 Functional Browser-Side Image Tools**: Image Resizer, Image Compressor, Image Cropper, JPG to PNG, PNG to JPG, WEBP Converter, Image Format Converter, Passport Photo Resizer, Bulk Image Resizer (with ZIP export), Image Rotator, and Aspect Ratio Calculator.
- **Zero Private Image Uploads**: All image processing runs locally via the HTML5 Canvas API.
- **Firebase Integration**: Google Sign-In admin authentication, Firestore database (`blogPosts`, `faqs`, `contactMessages`, `siteSettings`, `pageMeta`, `analyticsEvents`, `admins`), hardened `firestore.rules`, optional App Check, and Firebase Hosting config (`firebase.json`).
- **Admin Console (`/admin`)**: Role-protected dashboard for analytics overview, blog CMS, FAQ management, contact form inbox, per-page SEO metadata, GA4 Measurement ID, Search Console verification token, and Google AdSense slots.
- **Dynamic SEO Infrastructure**: `/sitemap.xml` (automatically includes public routes and published Firestore blog posts while excluding `/admin` routes), `/robots.txt`, canonical links, Open Graph, Twitter Cards, and Schema.org JSON-LD (`Organization`, `WebSite`, `SoftwareApplication`, `BreadcrumbList`, `Article`, `FAQPage`).

## Local Development
```bash
npm install
cp .env.example .env
npm run dev
```
The server starts on `http://localhost:3000`.

## Production Build
```bash
npm run build
NODE_ENV=production npm start
```

## Connecting Google Services

### 1. Firebase Hosting & Firestore Rules
1. Confirm `firebase-applet-config.json` points to your Firebase project.
2. Deploy Firestore security rules: `firebase deploy --only firestore:rules`.
3. Build and deploy Hosting: `npm run build && firebase deploy --only hosting`.
4. To add additional admins, create a document at `/admins/{USER_UID}` with `uid`, `email`, `displayName`, `role`, and `createdAt`.

### 2. Google Analytics 4 (GA4)
1. Create a Web Data Stream in GA4 and copy the Measurement ID (`G-XXXXXXXXXX`).
2. Paste it into **Admin Dashboard → Settings & Ads → GA4 Measurement ID** (or set `VITE_GA_MEASUREMENT_ID` in `.env`).
3. Analytics loads conditionally with privacy consent support (`analytics_storage`).

### 3. Google Search Console
1. Add your domain property in Google Search Console.
2. Copy the HTML meta tag `content` token into **Admin Dashboard → Settings & Ads → Search Console Verification Token** (or `VITE_GSC_VERIFICATION`).
3. Submit `https://your-domain.com/sitemap.xml` inside Search Console. (Note: indexing and rankings depend on Google's crawling and quality evaluation.)

### 4. Google AdSense
1. When ready and approved, enter your `ca-pub-XXXXXXXXXXXXXXXX` client ID and ad unit slot IDs inside **Admin Dashboard → Settings & Ads** and enable ad slots.
2. Ad slots render outside interactive image editing surfaces.

### 5. Custom Domain
Connect your custom domain inside **Firebase Console → Hosting → Add custom domain** (or your Cloud Run domain mappings) and point the requested DNS `A`/`TXT` records. HTTPS is provisioned automatically.
