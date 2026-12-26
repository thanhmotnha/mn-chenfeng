#!/usr/bin/env bash
# Dựng lại src/lib-3d.js từ three.js (MIT). Chỉ cần chạy khi thêm lớp mới trong vao.js:
#   cd tools/phoi3d && npm i --no-save three@0.188.0 esbuild && ./dung.sh
set -euo pipefail
cd "$(dirname "$0")"
ESB="${ESBUILD:-node_modules/.bin/esbuild}"
"$ESB" vao.js --bundle --minify --format=iife --global-name=MNCF3 --charset=utf8 --legal-comments=none --outfile=ra.js --log-level=warning
{ echo '/*! three.js — MIT License, Copyright © 2010-2025 three.js authors. Dựng bằng tools/phoi3d/dung.sh, không sửa tay. */'; echo '(function(root){var nho;root.MNCF3D_TAO=function(){if(nho)return nho;'; cat ra.js; echo 'return nho=MNCF3};})(typeof self!=="undefined"?self:this);'; } > ../../src/lib-3d.js
rm ra.js
