# Couch QA — locked “wow” screenshots (owner #4)

One **acceptance frame** per game per release when visuals or feel change. Not required on every deploy (owner #2).

## City Nights

| | |
|---|---|
| **Beat** | **Freeway nitro** — first boost toast + FOV punch (locked in product vision) |
| **Frame** | Phone landscape; road + props visible; HUD readable |
| **Command** | `cd drive-world && npm run test:smoke` (add `PLAYTEST_SHOTS=/opt/cursor/artifacts` when capturing) |

## Battleworld

| | |
|---|---|
| **Beat** | Boost **swoop** toward **Reach Hand** silhouette (locked in product vision) |
| **Frame** | Blue sky, cloud deck, third-person chase, monument silhouette |
| **Command** | `cd flight-nemulator && PLAYTEST_BURST=1 npm run test:playtest` |

Store artifacts under `/opt/cursor/artifacts/` or release notes; attach to game-finish slice when closing a slice `done`.