# Set up the lab

## Download the applications

Do this part before class. It downloads about 1.2 GB.

1. Install [Docker Desktop](https://docs.docker.com/get-started/get-docker/) (Windows or Mac) or Docker Engine with the Compose plugin (Linux). Open it and wait until it says it is running.
2. Make a new folder named `zap-lab` and save this file in it. The name must be exactly `compose.yml`, not `compose.yml.txt`.

    [Download compose.yml](files/compose.yml){ .md-button .md-button--primary download="compose.yml" }

3. Open a terminal in that folder. On Windows 11, right-click inside the folder and choose **Open in Terminal**.
4. Download the two applications:

    ```
    docker compose pull
    ```

## Start the lab

1. In the same terminal, run:

    ```
    docker compose up -d
    ```

2. Wait about 15 seconds, then open both addresses:

    - The shop: <http://localhost:3000>
    - ZAP: <http://localhost:8080/zap>

    ZAP is a desktop program shown inside your browser. Its window takes about 30 seconds to appear.

3. ZAP asks if you want to persist the session. Choose **No, I do not want to persist this session at this moment in time**, then click **Start**.

    ![ZAP start window asking whether to persist the session](img/start.jpg){ width="750" }

4. A **Manage Add-ons** window opens. Close it with the **X** at its top right. You do not need updates for this lab.
5. Maximise the ZAP window with the square button at its top right.

## The ZAP window

![ZAP main window, with the Sites tree at the left, requests at the right and tabs at the bottom](img/main.jpg)

- **Left:** the sites ZAP knows.
- **Right:** details of a request.
- **Bottom:** results, such as Alerts.

!!! note "The shop has two addresses"

    In your own browser it is `http://localhost:3000`. Inside ZAP it is `http://juice-shop:3000`, because ZAP runs in its own container, where `localhost` means ZAP itself.

Something not working? See [Fix problems](troubleshooting.md).
