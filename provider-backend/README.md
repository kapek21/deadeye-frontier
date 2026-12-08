# BoS provider-backend template

Standalone HMAC bridge between a game iframe and Battle of Skills / BitBatle.

```
iframe → POST/GET this backend → HMAC → battleofskills.com
                 ↘ soft anti-cheat → logs/suspect/<gameId>-<session>-<ts>.json
```

## Local

```bash
cp .env.example .env
npm install
npm run mock:bos   # terminal 1 — mock platform :45090
npm start          # terminal 2 — provider :43080
npm run smoke      # terminal 3 — authorize + journal score + suspect path
```

Mock integration URL for game launch:

`http://localhost:45090/api/integration/external-games`

Game iframe must call **this** backend only (`VITE_PROVIDER_BACKEND_URL=http://localhost:43080`), never `battleofskills.com` from the browser.

### Endpoints

| Method | Path | Role |
|--------|------|------|
| GET | `/health` | liveness |
| GET | `/authorize` | proxy BoS authorize |
| POST | `/move` | accept journal batch (studio only; not forwarded upstream yet) |
| POST | `/score` | proxy BoS score; runs soft suspect heuristics; always forwards valid scores |

Score body may include `state.journal` (see `_bos-iframe-client/BOS-H4-CONTRACT.md`). Suspect does **not** block the match — file is written for group review.

## Suspect logs — jak analizować na grupie

1. Na serwerze / lokalnie: katalog `logs/suspect/`.
2. Nazwa pliku: `<GAME_SLUG>-<session>-<timestamp>.json` — slug = ID gry; session da się powiązać z pojedynkiem w panelu BoS.
3. Pola: `reasons[]`, `score`, `journal`, `playToken`.
4. Typowe `reasons`: `missing_journal`, `empty_journal`, `score_without_gameplay`, `session_time_overflow`, `score_jump`, `bad_seq`, `duplicate_finished`, `duplicate_play_token`.
5. Wrzuć plik JSON na kanał grupy; nie commituj sekretów / pełnych tokenów produkcyjnych do gita.

`logs/` jest w `.gitignore`.

## Copy into a game

```bash
./scripts/copy-to-game.sh ../deckbuilding 43100 deckbuilding
```

## Deploy on Ceti (bos-games.bitbatle.com)

1. Front build → `/srv/external-games/public/<slug>/`
2. This backend → e.g. `/srv/external-games/backends/<slug>/`
3. Set production `.env`: real `PROVIDER_KEY` / `SHARED_SECRET`, `GAME_ORIGINS=https://bos-games.bitbatle.com`, `INTEGRATION_ALLOWED_HOSTS=battleofskills.com,battleofskills.com`, `REQUIRE_HTTPS=true`, unique `PORT`
4. `scripts/start.sh` — ask Bartek to add to boot sequence
5. Panel: register external game URL + create duel „Gra zewnętrzna”
6. Test as **player** account with tokens
7. Ensure process cwd can write `logs/suspect/` (or symlink to persistent volume)

## Security

- `SHARED_SECRET` never in frontend / git / logs
- CORS allowlist = game origins only
