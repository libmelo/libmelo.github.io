#!/bin/sh
set -eu
npm run build
echo 'Verified site/dist. Publish the contents of this directory on the master Pages branch.'
