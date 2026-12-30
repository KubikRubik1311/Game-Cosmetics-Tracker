# Fortnite catalogue data

This is the project's own structured catalogue. It is not bulk-copied from an unofficial API or datamining dump.

## Suggest an entry

Use the repository's **Submit a Fortnite cosmetic** issue form. Submissions are proposals only: a maintainer must verify the details and media rights before adding an entry to the public JSON database.

Each database item supports:
- `id`: stable unique identifier
- `name`, `type`, `rarity`: verified item metadata
- `series`, `set`: optional grouping
- `imageUrl`, `videoUrl`: optional HTTPS links
- `mediaRights`: required confirmation when media is attached
- `sourceUrl`: evidence page for the metadata
- `verifiedAt`: ISO 8601 verification time
- `status`: `verified` or `pending`

Only `verified` entries are shown publicly. Pending submissions are not published.

## Automatic check

GitHub Actions runs every six hours and can also be started manually. It validates the JSON structure, duplicate IDs, required evidence fields, HTTPS links and media-rights declaration. It also checks the reachability of source/media links when possible. Some hosts reject automated HEAD requests, so an inconclusive link check is not proof that the link is broken.

This is currently an integrity and link audit, not automatic discovery of new Fortnite releases. We will only add an automated data feed after confirming that its terms permit our intended use. The workflow does not scrape Epic or copy third-party databases.
