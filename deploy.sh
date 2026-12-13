#!/bin/sh
set -eu
npm run build
echo 'Verified site/dist. Push the reviewed source changes to source to publish via GitHub Actions.'
