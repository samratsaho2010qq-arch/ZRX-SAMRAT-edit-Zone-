# Website Backup Guide

1. Keep the final website ZIP in a safe place outside the GitHub repository.
2. Before a large update, download the current repository as a ZIP from GitHub (Code → Download ZIP).
3. Keep the repository on the `main` branch and avoid deleting the previous ZIP backup until the new deployment is verified.
4. GitHub commit history also preserves earlier source versions; use it to compare or restore files if needed.

The website itself is static and does not contain a server-side database. Bookmark, theme and recently viewed data are stored only in each visitor's browser.
