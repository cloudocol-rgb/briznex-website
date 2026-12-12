# Fonts

- `InterVariable.woff2`: Inter v4.1, unmodified (SHA-256 `693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3`). Kept for provenance and regeneration.
- `InterVariable-latin.woff2`: the file the site serves (D154). A Latin, punctuation, arrows and currency subset of the file above, with variable axes and OpenType features kept. Regenerate with `scripts/fonts/subset-inter.py`, which fails if any character used by the site is missing.
- `LICENSE-Inter.txt`: SIL Open Font License 1.1. Inter declares no Reserved Font Name, so the subset may keep the name.
