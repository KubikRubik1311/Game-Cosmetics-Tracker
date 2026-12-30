# Fortnite catalogue data

This is the project's own structured catalogue. It is intentionally not bulk-copied from an unofficial API or datamining dump.

## Add an entry

Add an object to `items` in `fortnite-cosmetics.json`:

- `id`: stable unique identifier
- `name`, `type`, `rarity`: verified item metadata
- `series`, `set`: optional grouping
- `imageUrl`, `videoUrl`: optional HTTPS media URLs; use only media that the project is allowed to display
- `sourceUrl`: page supporting the metadata
- `verifiedAt`: date/time when checked (ISO 8601)
- `status`: `verified` or `pending`

Only `verified` entries are shown publicly. Pending submissions can be reviewed before publication.

## Automatic check

GitHub Actions runs every six hours and can also be started manually. It validates the local JSON structure, duplicate IDs, required evidence fields and HTTPS media links, then updates `fortnite-catalog-status.json`.

This first version is an integrity audit, not an automatic discovery of newly released Fortnite items. Automatic discovery needs a source whose terms permit automated retrieval and republication. The workflow does not scrape Epic or copy third-party databases.
