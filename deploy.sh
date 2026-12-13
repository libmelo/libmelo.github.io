#!/bin/sh
set -eu
npm run clean
npm run build
npm run deploy
