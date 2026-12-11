#!/bin/sh
cd "$(dirname "$0")" && (cat head.html body.html; echo '<script>'; echo '{'; cat data.js snap.js app.js; echo '}'; echo '</script>'; echo '</body></html>') > index.html && node -e "const h=require('fs').readFileSync('index.html','utf8');new Function(h.split('<script>')[1].split('</script>')[0]);console.log('ok',h.length)"
