# Tennis Shots & Errors

A static NSL Analytics project for exploring rally endings by match, player, and charted rivalry. The default match is the 2023 Wimbledon men's final. Select a rally-length group to inspect individual points, or switch to Player and Head-to-head to compare game-weighted and pooled averages.

## Preview and integration

The separate Rally-Analysis.html review file opens directly in a modern browser and contains the complete archive. The website version loads individual point files on demand. From this directory run `python3 -m http.server 8000` and open `http://localhost:8000/`.

For NSL's Astro portfolio, copy index.html, the two JavaScript files, the two CSS files, assets/, data/ and scripts/build_data.py together (preserve the scripts/ path for the source download) into public/projects/tennis-shots-and-errors/. Link that route from the project index. The site uses relative asset paths and requires no API keys. Verify the preview before publishing.

## Data and checks

See [data/NOTICE.md](data/NOTICE.md) for source, exclusions, licensing and rebuild instructions. Player and rivalry coverage depends on available charted matches. The [glossary](GLOSSARY.md) defines the shot-counting convention.

Run `python3 -m unittest discover -s scripts` and `node scripts/test_analysis.mjs` from this directory. The JavaScript check uses a recent Node release with ES module syntax detection.
