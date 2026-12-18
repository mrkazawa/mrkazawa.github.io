# Fix problems

## "Cannot connect to the Docker daemon"

Docker is not running. Open Docker Desktop, wait until it is ready, and run the command again.

## "no configuration file provided"

The terminal is in the wrong folder, or the file has the wrong name. Run `dir` (Windows) or `ls` (Mac, Linux). You should see `compose.yml`.

## "port is already allocated"

Another program uses port 3000 or 8080. Close it, or change the port in `compose.yml`:

1. For example, change `127.0.0.1:3000:3000` to `127.0.0.1:3001:3000`.
2. Run `docker compose up -d` again.
3. Open `http://localhost:3001`. Inside ZAP the address does not change.

## The ZAP page is blank or stuck

Wait 30 seconds and reload the page. If that does not help, restart ZAP. You will start with an empty ZAP.

```
docker compose restart zap
```

## The shop does not start after my code change

See [Fix and retest](lab/fix.md#test-it-again).

## I want to start again from zero

This deletes your ZAP results and any change you made to the shop.

```
docker compose down
```

```
docker compose up -d
```
