# নতুন পোস্ট যোগ করার সহজ নিয়ম (বাংলা)

ওয়েবসাইটটি GitHub Pages-এ চলে, তাই শুধু ফোল্ডারে ছবি রাখলেই ছবির সঙ্গে Instagram/Download লিংক নিজে থেকে যুক্ত হতে পারে না। ছবির সঙ্গে পোস্টের নাম ও লিংক জানাতে একটি ছোট `manifest.json` তালিকা লাগে। HTML বা JavaScript কোড লিখতে হবে না; শুধু নির্দিষ্ট JSON তালিকায় তথ্য বসাতে হবে।

## CapCut Template
1. `capcut/images/` ফোল্ডারে Preview Image আপলোড করো (JPG/JPEG/WEBP, ১ MB-এর মধ্যে রাখার চেষ্টা করো)।
2. `capcut/manifest.json` খুলে নিচের মতো একটি item যোগ করো। নতুন পোস্টটি তালিকার একদম শেষে রাখবে।

```json
[
  {
    "title": "Template Name",
    "description": "এই Template কী কাজে লাগে",
    "image": "images/template-preview.webp",
    "templateUrl": "https://www.capcut.com/template/your-link",
    "downloadUrl": ""
  }
]
```

## ZRX SAMRAT T-Zone
1. `tzone/images/` ফোল্ডারে Preview Image আপলোড করো।
2. `tzone/manifest.json`-এ নাম, Description, Instagram ও Download Link যোগ করো।

```json
[
  {
    "title": "Template Name",
    "description": "Template-এর ছোট বিবরণ",
    "image": "images/template-preview.webp",
    "instagramUrl": "https://www.instagram.com/your-post/",
    "downloadUrl": "https://your-authorized-download-link"
  }
]
```

## VN Template
- `assets/vn/`-এ একই নামের `-preview.webp` ও `-qr.webp` ফাইল রাখো।
- Instagram/Download লিংক থাকলে `assets/vn/links.json`-এ template নামের key দিয়ে যোগ করো।

## Photo Editing Code
- Preview Image রাখো `photo-codes/images/`-এ।
- সেই একই নামের `.txt` ফাইল রাখো `photo-codes/` ফোল্ডারে। যেমন `example.webp` হলে কোডের ফাইল হবে `example.txt`।
- Details Page-এ সেই টেক্সট দেখাবে এবং Copy Code বাটন চালু হবে।

**সতর্কতা:** নিজের তৈরি বা শেয়ার করার অনুমতি আছে এমন কনটেন্ট ও লিংকই ব্যবহার করবে। GitHub-এ ফাইল যোগ/পরিবর্তন করে `main` branch-এ Commit করতে হবে; তারপর Pages deployment শেষ হলে ওয়েবসাইটে দেখা যাবে।
