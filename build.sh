#!/bin/sh
set -eu

# Run from the repository root. Only these paths are public.
test -f index.html && test -f me.html || exit 1
rm -rf _site
mkdir _site
cp -R index.html me.html robots.txt sitemap.xml css js fonts img _site/

# Keep the terminal entry point intact and the browser redirect one-way.
printf '\033[?7l\033[8m' | grep -qF -f - _site/index.html
grep -qF '0;url=/me.html' _site/index.html
grep -qF '<h1>' _site/me.html
test ! -e _site/CAREER_AUDIT.md
