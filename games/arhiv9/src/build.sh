#!/bin/sh
# npm i three esbuild  →  sh src/build.sh
npx esbuild "$(dirname "$0")/gfx.js" --bundle --minify --target=es2019 --legal-comments=inline --outfile="$(dirname "$0")/../gfx.js"
