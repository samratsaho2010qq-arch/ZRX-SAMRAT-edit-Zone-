# CapCut Templates: no-code upload guide

Upload a preview image (JPG/JPEG/WEBP, preferably under 1 MB) into `capcut/images/`. Then add one item to `capcut/manifest.json` using the example below. This is a data entry file, not JavaScript/HTML code.

```json
[
  {
    "title": "Your Template Name",
    "description": "Short purpose/what the template does.",
    "image": "images/your-preview.webp",
    "templateUrl": "https://www.capcut.com/template/...",
    "downloadUrl": ""
  }
]
