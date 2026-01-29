#!/usr/bin/env bash

set -e

# Compile tweeter-shared
#(
#cd ../tweeter-shared
#npm run build
#)

# Transpile
powershell.exe -Command tsc

# Clean up previous
rm dist.zip || :
rm lambda_layer.zip || :

(
cd dist
zip -r ../dist.zip *
)

#mkdir -p nodejs
#cp -rL node_modules nodejs
#zip -r lambda_layer.zip nodejs
#rm -rf nodejs