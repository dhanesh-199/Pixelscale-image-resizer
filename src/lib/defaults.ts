import type { BlogPost, FaqItem, PageMetaItem, SiteSettings, ToolDefinition } from './types';
import heroCreativeStudio from '../assets/images/hero_creative_studio_1798455763455.jpg';
import sampleComparisonPhoto from '../assets/images/sample_comparison_photo_1798455765320.jpg';
import blogCompressionGuide from '../assets/images/blog_compression_guide_1798455763824.jpg';
import blogWebpFormats from '../assets/images/blog_webp_formats_1798455764233.jpg';
import blogSocialDimensions from '../assets/images/blog_social_dimensions_1798455765710.jpg';

export const HERO_IMAGE = heroCreativeStudio;
export const SAMPLE_IMAGE = sampleComparisonPhoto;
export const BLOG_IMG_COMPRESSION = blogCompressionGuide;
export const BLOG_IMG_WEBP = blogWebpFormats;
export const BLOG_IMG_SOCIAL = blogSocialDimensions;

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'PixelScale',
  tagline: 'Private, browser-native image resizing and optimization for modern teams.',
  supportEmail: 'hello@pixelscale.app',
  gaMeasurementId: (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || '',
  gscVerificationCode: (import.meta.env.VITE_GSC_VERIFICATION as string | undefined) || '',
  adsEnabled: false,
  adsenseClientId: (import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined) || '',
  homeAdSlot: '',
  toolAdSlot: '',
  blogAdSlot: '',
};

export const RESIZE_PRESETS = [
  { id: 'custom', label: 'Custom Size', width: 1200, height: 800, group: 'Custom' },
  { id: 'ig-post', label: 'Instagram Post', width: 1080, height: 1080, group: 'Social' },
  { id: 'ig-story', label: 'Instagram Story', width: 1080, height: 1920, group: 'Social' },
  { id: 'yt-thumb', label: 'YouTube Thumbnail', width: 1280, height: 720, group: 'Social' },
  { id: 'yt-art', label: 'YouTube Channel Art', width: 2560, height: 1440, group: 'Social' },
  { id: 'fb-post', label: 'Facebook Post', width: 1200, height: 630, group: 'Social' },
  { id: 'li-post', label: 'LinkedIn Post', width: 1200, height: 627, group: 'Social' },
  { id: 'wa-dp', label: 'WhatsApp DP', width: 640, height: 640, group: 'Social' },
] as const;

export const PASSPORT_PRESETS = [
  { id: 'us', label: 'US Passport (2×2 in)', width: 600, height: 600, dpi: 300, physical: '51 × 51 mm' },
  { id: 'in', label: 'India Passport / Visa', width: 600, height: 600, dpi: 300, physical: '51 × 51 mm' },
  { id: 'uk', label: 'UK / EU Passport (35×45 mm)', width: 413, height: 531, dpi: 300, physical: '35 × 45 mm' },
  { id: 'ca', label: 'Canada Passport (50×70 mm)', width: 591, height: 827, dpi: 300, physical: '50 × 70 mm' },
  { id: 'au', label: 'Australia Passport (35×45 mm)', width: 413, height: 531, dpi: 300, physical: '35 × 45 mm' },
  { id: 'jp', label: 'Japan Visa (45×45 mm)', width: 531, height: 531, dpi: 300, physical: '45 × 45 mm' },
] as const;

export const ALL_TOOLS: ToolDefinition[] = [
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    shortName: 'Resizer',
    path: '/image-resizer',
    description: 'Resize by exact pixels, percentage, or social presets with live quality preview.',
    category: 'Core',
    metaTitle: 'Image Resizer – Resize JPG, PNG & WEBP Online | PixelScale',
    metaDescription: 'Resize images by custom dimensions, percentage, or social media presets with before/after preview directly in your browser.',
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    shortName: 'Compressor',
    path: '/image-compressor',
    description: 'Reduce file size for faster page loads while preserving sharp visual detail.',
    category: 'Core',
    metaTitle: 'Image Compressor – Reduce Image Size Without Blur | PixelScale',
    metaDescription: 'Compress JPG, PNG, and WEBP images locally in your browser with real-time file size savings and side-by-side comparison.',
  },
  {
    id: 'image-cropper',
    name: 'Image Cropper',
    shortName: 'Cropper',
    path: '/image-cropper',
    description: 'Frame subjects cleanly with freeform or locked 1:1, 4:3, 16:9, and 9:16 crop guides.',
    category: 'Core',
    metaTitle: 'Image Cropper – Crop Photos to Exact Ratios | PixelScale',
    metaDescription: 'Interactive browser image cropper with draggable crop box and aspect ratio presets for social, web, and print.',
  },
  {
    id: 'bulk-resizer',
    name: 'Bulk Image Resizer',
    shortName: 'Bulk Resizer',
    path: '/bulk-resizer',
    description: 'Process dozens of images at once and export everything as a single ZIP archive.',
    category: 'Core',
    metaTitle: 'Bulk Image Resizer – Batch Resize & Download ZIP | PixelScale',
    metaDescription: 'Batch resize, compress, and convert multiple photos simultaneously with instant client-side ZIP download.',
  },
  {
    id: 'jpg-to-png',
    name: 'JPG to PNG Converter',
    shortName: 'JPG to PNG',
    path: '/jpg-to-png',
    description: 'Convert JPEG photographs into lossless PNG files with crisp edge fidelity.',
    category: 'Convert',
    defaultFormat: 'image/png',
    metaTitle: 'JPG to PNG Converter – Fast Lossless Conversion | PixelScale',
    metaDescription: 'Convert JPG and JPEG files to lossless PNG format right in your browser without uploading private photos.',
  },
  {
    id: 'png-to-jpg',
    name: 'PNG to JPG Converter',
    shortName: 'PNG to JPG',
    path: '/png-to-jpg',
    description: 'Turn heavy PNG graphics into lightweight JPEGs with custom background fill.',
    category: 'Convert',
    defaultFormat: 'image/jpeg',
    metaTitle: 'PNG to JPG Converter – Shrink PNG File Size | PixelScale',
    metaDescription: 'Convert PNG images to compact JPG format with adjustable quality and white background flattening.',
  },
  {
    id: 'webp-converter',
    name: 'WEBP Converter',
    shortName: 'WEBP Converter',
    path: '/webp-converter',
    description: 'Export modern WEBP assets built for Core Web Vitals and fast mobile delivery.',
    category: 'Convert',
    defaultFormat: 'image/webp',
    metaTitle: 'WEBP Converter – Convert Images to Modern WEBP | PixelScale',
    metaDescription: 'Convert JPG, PNG, and GIF frames to modern WEBP format for smaller web payloads and faster LCP scores.',
  },
  {
    id: 'image-converter',
    name: 'Image Format Converter',
    shortName: 'Format Converter',
    path: '/image-converter',
    description: 'Switch smoothly between JPG, PNG, and WEBP with fine quality controls.',
    category: 'Convert',
    metaTitle: 'Image Format Converter – JPG, PNG & WEBP | PixelScale',
    metaDescription: 'Convert between JPG, PNG, and WEBP formats locally with instant output size estimation.',
  },
  {
    id: 'passport-photo-resizer',
    name: 'Passport Photo Resizer',
    shortName: 'Passport Photo',
    path: '/passport-photo-resizer',
    description: 'Crop and export 300 DPI passport and visa photos for US, India, UK, EU, Canada, and more.',
    category: 'Utility',
    metaTitle: 'Passport Photo Resizer – Official Visa Dimensions | PixelScale',
    metaDescription: 'Create properly sized passport and visa photos for US, India, UK, EU, Canada, Australia, and Japan privately in your browser.',
  },
  {
    id: 'image-rotator',
    name: 'Image Rotator',
    shortName: 'Rotator',
    path: '/image-rotator',
    description: 'Rotate by 90°, fine custom angles, or mirror horizontally and vertically.',
    category: 'Utility',
    metaTitle: 'Image Rotator & Flipper – Fix Photo Orientation | PixelScale',
    metaDescription: 'Rotate photos 90°, 180°, custom degrees, or flip horizontally and vertically with instant download.',
  },
  {
    id: 'aspect-ratio-calculator',
    name: 'Aspect Ratio Calculator',
    shortName: 'Ratio Calculator',
    path: '/aspect-ratio-calculator',
    description: 'Compute exact width/height ratios, GCD simplified proportions, and responsive CSS rules.',
    category: 'Utility',
    metaTitle: 'Image Aspect Ratio Calculator – Dimensions & CSS | PixelScale',
    metaDescription: 'Calculate exact image aspect ratios, scale dimensions proportionally, and copy clean CSS aspect-ratio snippets.',
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-lossless-compression',
    title: 'The Practical Guide to Image Compression Without Visible Quality Loss',
    slug: 'complete-guide-to-lossless-image-compression',
    excerpt: 'Learn how quality sliders, chroma subsampling, and pixel dimensions work together to cut page weight by 60–80% while keeping photographs razor sharp.',
    content: `Optimizing images is the single highest-leverage improvement most websites can make for load speed and Core Web Vitals. Yet many teams either leave multi-megabyte camera originals untouched or over-compress assets until gradients band and text halos appear.

## 1. Resize Dimensions Before Compressing
Compression cannot erase wasted pixels. A 4000×3000 photograph displayed inside a 1000px card forces visitors to download sixteen times more pixel data than their screen needs. Always resize the image to match its rendered layout width (up to 2× for high-density Retina displays) before adjusting encoder quality.

## 2. Choose the Right Quality Target
For modern web photography encoded as JPG or WEBP, a quality setting between 76 and 84 typically reduces file size dramatically with no perceptible difference at normal viewing distances. Reserve settings above 90 for print proofs or fine art galleries.

## 3. Match Format to Content Type
Use **WEBP** for general web delivery, **JPG** for broad legacy compatibility with photographs, and **PNG** only when you need crisp vector-like text, sharp UI screenshots, or alpha transparency.

## 4. Audit Visually With Side-by-Side Comparison
Numbers only tell part of the story. Always compare the original and optimized renders along sharp edges, skies, and skin tones. PixelScale renders the exact encoded output directly in your browser so you can inspect compression artifacts before clicking Download.`,
    category: 'Compression',
    coverImage: BLOG_IMG_COMPRESSION,
    altText: 'Close-up camera lens element reflecting blue and violet light on matte studio background',
    authorName: 'PixelScale Editorial',
    readTimeMinutes: 5,
    metaTitle: 'Guide to Image Compression Without Quality Loss | PixelScale',
    metaDescription: 'Cut image file sizes by 60–80% using proper pixel sizing, quality targets, and side-by-side browser inspection.',
    published: true,
    createdAt: new Date('2026-11-12T10:00:00Z'),
    updatedAt: new Date('2026-11-12T10:00:00Z'),
  },
  {
    id: 'post-webp-vs-jpg-vs-png',
    title: 'WEBP vs JPG vs PNG: Choosing the Fastest Format for Every Asset',
    slug: 'webp-vs-jpg-vs-png-best-format-for-web-speed',
    excerpt: 'A clear engineering breakdown of file sizes, transparency support, and browser compatibility across JPG, PNG, and WEBP.',
    content: `Selecting the right image format prevents bloated hero banners and blurry icons. Here is how the three core web formats compare in production.

## JPG (JPEG)
JPG uses lossy compression tuned specifically for continuous-tone photographs. It excels at organic lighting, gradients, and landscapes, though it does not support transparent backgrounds.

## PNG
PNG uses lossless compression, preserving every single pixel identically. It shines on logos, UI mockups, and transparent overlays—but grows very large when used for camera photos.

## WEBP
WEBP supports both lossy and lossless compression as well as alpha transparency. Across real-world web assets, WEBP routinely trims 25–35% off equivalent JPG sizes and even more compared to PNGs.

## Practical Rule of Thumb
- **Hero photos & blog images:** WEBP at 78–84% quality (with JPG fallback for email newsletters).
- **Screenshots & sharp diagrams:** Lossless WEBP or PNG.
- **Social media uploads:** JPG or PNG matching each network's recommended pixel dimensions.`,
    category: 'Formats',
    coverImage: BLOG_IMG_WEBP,
    altText: 'Color swatches, glass prism, and aluminum ruler arranged cleanly on white archival paper',
    authorName: 'PixelScale Editorial',
    readTimeMinutes: 4,
    metaTitle: 'WEBP vs JPG vs PNG: Best Format for Web Speed | PixelScale',
    metaDescription: 'Compare WEBP, JPG, and PNG file sizes, transparency support, and ideal use cases for faster websites.',
    published: true,
    createdAt: new Date('2026-11-28T10:00:00Z'),
    updatedAt: new Date('2026-11-28T10:00:00Z'),
  },
  {
    id: 'post-social-dimensions',
    title: 'Social Media Image Dimensions Cheat Sheet for Creators & Marketers',
    slug: 'social-media-image-dimensions-reference-guide',
    excerpt: 'Reference the exact pixel sizes for Instagram, YouTube, LinkedIn, Facebook, and WhatsApp so platforms never awkwardly crop your visuals.',
    content: `Every social platform applies its own automated cropping and re-encoding pipeline. Exporting at the native aspect ratio prevents soft upscaling and sliced headlines.

## Recommended Dimensions
- **Instagram Post:** 1080 × 1080 px (1:1 square)
- **Instagram Story / Reel Cover:** 1080 × 1920 px (9:16 vertical)
- **YouTube Thumbnail:** 1280 × 720 px (16:9 widescreen)
- **YouTube Channel Art:** 2560 × 1440 px (safe area centered at 1546 × 423 px)
- **Facebook Link Post:** 1200 × 630 px
- **LinkedIn Feed Post:** 1200 × 627 px
- **WhatsApp Profile Picture:** 640 × 640 px

## Quick Tip for Text Overlays
Keep critical headlines and logos inside the central 80% safe frame. Platforms place profile avatars, timestamps, and playback buttons around outer edges on mobile devices.`,
    category: 'Resizing',
    coverImage: BLOG_IMG_SOCIAL,
    altText: 'Tablet displaying mountain photo beside grid notebook and fine liner pen on white desk',
    authorName: 'PixelScale Editorial',
    readTimeMinutes: 4,
    metaTitle: 'Social Media Image Dimensions Guide | PixelScale',
    metaDescription: 'Exact pixel dimensions for Instagram, YouTube, LinkedIn, Facebook, and WhatsApp images to avoid bad crops.',
    published: true,
    createdAt: new Date('2026-12-08T10:00:00Z'),
    updatedAt: new Date('2026-12-08T10:00:00Z'),
  },
  {
    id: 'post-core-web-vitals',
    title: 'How Proper Image Sizing Improves Core Web Vitals & Search Visibility',
    slug: 'how-image-resizing-improves-core-web-vitals',
    excerpt: 'Understand Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), and how browser-native optimization supports stronger page experience.',
    content: `Google's Core Web Vitals measure how quickly and stably a page loads for real visitors. Images directly affect two of the three primary metrics.

## Largest Contentful Paint (LCP)
On landing pages and editorial articles, the hero image is usually the largest element above the fold. Delivering an oversized 4 MB PNG delays LCP by seconds on cellular connections. Resizing to the exact container width and exporting as WEBP slashes transfer time immediately.

## Cumulative Layout Shift (CLS)
When images lack explicit width and height attributes or aspect-ratio containers, surrounding text jumps as files decode. Pairing properly sized exports with our Aspect Ratio Calculator eliminates layout shifts.

## Honest SEO Expectations
Clean image optimization strengthens page speed and user experience—one of many factors search engines consider—though no tool can guarantee specific rankings or automatic indexing. Combine fast media with useful original content, descriptive alt attributes, and clear internal links.`,
    category: 'SEO & Speed',
    coverImage: SAMPLE_IMAGE,
    altText: 'Mediterranean whitewashed coastal terraces overlooking calm sapphire blue sea under crisp daylight',
    authorName: 'PixelScale Editorial',
    readTimeMinutes: 5,
    metaTitle: 'How Image Resizing Improves Core Web Vitals | PixelScale',
    metaDescription: 'Practical ways properly sized images and modern formats support faster LCP and zero layout shift.',
    published: true,
    createdAt: new Date('2026-12-18T10:00:00Z'),
    updatedAt: new Date('2026-12-18T10:00:00Z'),
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-privacy',
    question: 'Are my uploaded images stored on your servers?',
    answer: 'No. Every resizing, cropping, rotating, compressing, and conversion operation runs directly inside your browser using the HTML5 Canvas API. Your private files never leave your device unless you choose to share them elsewhere.',
    category: 'Privacy',
    order: 1,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'faq-formats',
    question: 'Which image formats are supported for upload and export?',
    answer: 'You can upload JPG, JPEG, PNG, WEBP, and GIF images (for GIF, the browser renders the static frame for resizing). You can export optimized files as JPG, PNG, or WEBP.',
    category: 'Formats',
    order: 2,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'faq-bulk',
    question: 'How many images can I resize at once with the Bulk Resizer?',
    answer: 'You can queue dozens of images in a single batch directly inside your browser, apply unified width, height, format, and quality settings, and download everything as one organized ZIP archive. Actual capacity depends on your device memory.',
    category: 'Bulk Tools',
    order: 3,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'faq-quality',
    question: 'What quality setting gives the best balance between size and clarity?',
    answer: 'For photographs exported as JPG or WEBP, a quality between 78% and 84% usually cuts file sizes significantly without noticeable artifacts. PNG exports are lossless, so resizing dimensions is the primary way to reduce PNG file size.',
    category: 'Performance',
    order: 4,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'faq-passport',
    question: 'Does the Passport Photo Resizer meet official dimensions?',
    answer: 'Our presets match standard digital dimensions at 300 DPI for US, India, UK, EU, Canada, Australia, and Japan applications. Because government offices also enforce lighting, background color, and head-position rules, always double-check the final photo against your official authority guidelines before submitting.',
    category: 'General',
    order: 5,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'faq-free',
    question: 'Is PixelScale free to use without watermarks?',
    answer: 'Yes. All core image resizing, compression, cropping, rotating, and conversion tools are free to use with no watermarks or forced account registration.',
    category: 'General',
    order: 6,
    visible: true,
    createdAt: null,
    updatedAt: null,
  },
];

export const DEFAULT_PAGE_META: PageMetaItem[] = ALL_TOOLS.map((t) => ({
  id: t.id,
  path: t.path,
  title: t.metaTitle,
  description: t.metaDescription,
  enabled: true,
}));
