# T23: Add Local Andika Font

## Prerequisites (User must do manually)
1. Download Andika font from https://github.com/itfoundry/Andika/releases/download/v3.0/Andika-3.0.zip
2. Extract the `.woff2` files for regular and bold weights
3. Place them in `fonts/` directory

## Steps
1. Create `/Users/as/pokemon-math/fonts/` directory
2. Copy to `fonts/Andika-Regular.woff2` and `fonts/Andika-Bold.woff2`
3. Add a copy of the SIL OFL license file as `fonts/ANDIKA-OFL-1.1.txt`

## Then run
```sh
npm run test:unit -- fonts
```

This will verify the font files load correctly in tests.
