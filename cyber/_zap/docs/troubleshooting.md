# Fix problems

## "Cannot connect to the Docker daemon"

Docker is not running. The `docker` command only passes your orders to a background program, the *daemon*, which does the work. Open Docker Desktop, wait until it is ready, and run the command again.

## "no configuration file provided"

Docker Compose looks for `compose.yml` in the folder where your terminal is. The terminal is in the wrong folder, or the file has the wrong name. List the files in the folder:

=== "Windows"

    ``` { .text .cmd }
    dir
    ```

=== "Mac and Linux"

    ``` { .text .cmd }
    ls
    ```

You should see `compose.yml`.

## "port is already allocated"

Another program uses [port](glossary.md#localhost-and-port){ .term } 3000 or 8080, and two programs cannot share one port. Close it, or change the port in `compose.yml`:

1. For example, change `127.0.0.1:3000:3000` to `127.0.0.1:3001:3000`. The middle number is the port on your laptop, and the last one is the port inside the container.
2. Start the lab again:

    ``` { .text .cmd }
    docker compose up -d
    ```

3. Open `http://localhost:3001`. Inside ZAP the address does not change.

## The ZAP page is blank or stuck

Wait a little and reload the page. If that does not help, restart ZAP. You will start with an empty ZAP.

``` { .text .cmd }
docker compose restart zap
```

## The shop does not start after my code change

See [Fix and retest](lab/fix.md#test-it-again).

## I want to start again from zero

This deletes your ZAP results and any change you made to the shop.

``` { .text .cmd }
docker compose down
```

``` { .text .cmd }
docker compose up -d
```
