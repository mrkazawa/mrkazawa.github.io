# 2. Crawl the shop

ZAP can only test pages it knows about. The AJAX Spider opens the shop in a hidden browser and clicks around to find them. Juice Shop builds its pages with JavaScript, so a spider that only follows links would miss most of it.

## Start the spider

1. Open **Tools → AJAX Spider…**
2. Set **Starting Point** to:

    ```
    http://juice-shop:3000
    ```

3. Tick **Show Advanced Options**. An **Options** tab appears.
4. In **Options**, set **Maximum Duration** to `2`. The default is 60 minutes.

    ![AJAX Spider options with Maximum Duration set to 2](../img/spideropt.jpg){ width="662" }

5. Click **Start Scan** and wait one to two minutes. The list can stay empty for the first 15 seconds. The crawl is finished when the red spider count at the bottom right goes back to 0.
6. Click the **Alerts** tab.

!!! success "You should see"

    About 8 alerts, with none rated High. Your numbers may differ a little.

![Alerts tab listing eight passive alerts](../img/passive.jpg)

So far ZAP has only watched normal traffic. These are passive scan results.

## Read an alert

Open **Content Security Policy (CSP) Header Not Set** with the small arrow and click the line below it. Look at two values:

- **Risk:** how bad it would be. A red flag is High, orange is Medium, yellow is Low, and blue is Informational.
- **Confidence:** how sure ZAP is.

They are separate. An alert can be High risk with Low confidence, and you will meet one in the next step.
