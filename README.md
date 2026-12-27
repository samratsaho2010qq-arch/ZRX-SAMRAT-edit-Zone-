# ZRX SAMRAT Edit Zone — Website Release 1.1

This is the source package for the ZRX SAMRAT Edit Zone static website, prepared for GitHub Pages. It is the website project (not the separate PWA app).

## Included improvements

- Homepage search for the main resource cards and galleries.
- Search and category filters on the All AI Prompts page.
- Clearer resource navigation and shortcut links.
- Mobile navigation accessibility and responsive layouts.
- Updated social/contact destinations using the links supplied for this project.
- Expanded sitemap and page-level SEO descriptions/canonical URLs.
- Existing Welcome Pop-up design and its ENTER WEBSITE button are preserved.

## Publish on GitHub Pages

1. Download and extract this ZIP.
2. Upload the **contents** of `ZRX-SAMRAT-edit-Zone--main` to the root of the existing GitHub repository (not the containing folder itself).
3. Commit the changes to the `main` branch.
4. In GitHub, open **Settings → Pages** and ensure the source is **Deploy from a branch**, branch **main**, folder **/ (root)**.
5. Wait for the Pages deployment workflow to finish, then open the website URL.

## Adding resources

- AI prompts: add the prompt page/image and update `prompts/manifest.json`.
- Photo codes: upload supported image files to `photo-codes/images/`.
- VN templates: upload a preview and matching QR image into `assets/vn/`; use matching names ending in `-preview` and `-qr`.
- The GitHub Action in `.github/workflows/` updates the VN manifest after uploads.

## Notes

- This is a static website. Dynamic resource galleries use the repository's public GitHub contents API and the JSON manifests in this package.
- Do not upload private or copyrighted material unless you have permission to use it.
- Test the GitHub Pages deployment after publishing; creating this ZIP does not itself publish changes to GitHub.
