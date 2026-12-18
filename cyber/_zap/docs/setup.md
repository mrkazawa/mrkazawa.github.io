# Set up the lab

## What you are building

Two programs run on your laptop, each in its own [container](glossary.md#container){ .term }:

<ol class="flow">
<li><strong>Your browser</strong>Shows you both programs</li>
<li><strong>ZAP</strong>The scanner, on port 8080</li>
<li><strong>Juice Shop</strong>The target, on port 3000</li>
</ol>

Why containers? The shop is insecure on purpose, so you do not want to install it like a normal program. A container keeps it apart from your other files, and you can throw it away at the end.

Both programs are only open to your own laptop. Someone else on the campus Wi-Fi cannot reach your insecure shop.

## Download the applications

This downloads about 1.2 GB, so use a good connection.

1. Install [Docker Desktop](https://docs.docker.com/get-started/get-docker/) (Windows or Mac) or Docker Engine with the Compose plugin (Linux). Open it and wait until it says it is running.
2. Make a new folder named `zap-lab`. In it, create a file named `compose.yml` with this content:

    ``` { .yaml .edit title="compose.yml" }
    --8<-- "files/compose.yml"
    ```

    You can also [download the file](files/compose.yml){ download="compose.yml" }. The name must be exactly `compose.yml`, not `compose.yml.txt`.

3. Open a terminal in that folder. On Windows 11, right-click inside the folder and choose **Open in Terminal**.
4. Download the two applications:

    ``` { .text .cmd }
    docker compose pull
    ```

### Read it before you run it

Never run a file from the internet without looking inside. Find these lines in `compose.yml`:

- `services:` lists the two programs, `juice-shop` and `zap`.
- `image:` is which program to run. The version and the `sha256` code after it are fixed. The code is like a fingerprint: if the program were different in any way, Docker would refuse it. So everyone runs exactly the same programs.
- `ports:` connects a [port](glossary.md#localhost-and-port){ .term } on your laptop to the container. The `127.0.0.1` in front means "only from this laptop".

!!! question "Think first"

    What would change if you removed `127.0.0.1:` from the shop's port?

??? success "Answer"

    Docker would open the port to the whole network. Other people on the same Wi-Fi might then be able to reach your insecure shop.

## Start the lab

1. In the same terminal, run:

    ``` { .text .cmd }
    docker compose up -d
    ```

    `up` starts everything in the file. `-d` keeps it running in the background, so you can keep using the terminal.

2. Open both addresses. If a page does not load yet, wait a little and reload it.

    - The shop: <http://localhost:3000>
    - ZAP: <http://localhost:8080/zap>

    ZAP is a desktop program shown inside your browser, so its window needs a moment to appear.

3. ZAP asks if you want to persist the session, which means saving it to disk. Choose **No, I do not want to persist this session at this moment in time**, then click **Start**. You will export a report at the end instead.

    ![ZAP start window asking whether to persist the session](img/start.jpg){ width="750" }

4. A **Manage Add-ons** window opens. Close it with the **X** at its top right. You do not need updates for this lab.
5. Maximise the ZAP window with the square button at its top right.

## The ZAP window

![ZAP main window, with the Sites tree at the left, requests at the right and tabs at the bottom](img/main.jpg)

- **Left:** the sites ZAP knows. This is its map.
- **Right:** the [request and the response](glossary.md#http-request-and-response){ .term }. This is where you find proof.
- **Bottom:** results, such as Alerts. These are its suspicions.

## The shop has two addresses

In your own browser, the shop is `http://localhost:3000`. Inside ZAP, it is `http://juice-shop:3000`.

!!! question "Think first"

    Why can ZAP not use `localhost:3000`?

??? success "Answer"

    `localhost` always means "this same computer". ZAP runs in its own container, which behaves like a separate computer. For ZAP, `localhost` is ZAP itself, and there is no shop there. Docker lets the containers find each other by name, so ZAP uses the name `juice-shop`.

## Look at the target as a user

Before you test a system, learn what it is for. Use the shop for a moment: search for a product, open one, and look at the login page.

Write down three places where the shop accepts input from you. Keep the list. You will compare it with what ZAP finds.

Something not working? See [Fix problems](troubleshooting.md).
