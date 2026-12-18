# 2. Crawl the shop

<div class="goal" markdown>
**You will learn** how a scanner builds its map, and how much you can find without attacking anything.
</div>

## Why map first

ZAP can only test what it knows about. If it never finds the search function, it never tests it, and says nothing about it. Silence then looks like safety.

ZAP has two kinds of [spider](../glossary.md#spider){ .term }:

| Spider | How it works | Good for |
| --- | --- | --- |
| Traditional | Reads the page and follows the links in it | Older sites, where each page is a file |
| [AJAX](../glossary.md#ajax){ .term } Spider | Opens a real, hidden browser and clicks around | Modern sites, built by JavaScript |

!!! question "Think first"

    Open <http://localhost:3000> in your browser, right-click the page and choose **View page source**. Can you find a product name in the source? Which spider do you need?

??? success "Answer"

    The product names are not there. The page starts almost empty, and JavaScript asks the server for the products afterwards. A spider that only reads the page misses most of the shop, so you use the AJAX Spider.

## Start the spider

1. Open **Tools → AJAX Spider…**
2. Set **Starting Point** to:

    ``` { .text .zap }
    http://juice-shop:3000
    ```

3. Tick **Show Advanced Options**. An **Options** tab appears.
4. In **Options**, set **Maximum Duration** to `2`. The number is in minutes, and the default is 60.

    ![AJAX Spider options with Maximum Duration set to 2](../img/spideropt.jpg){ width="662" }

5. Click **Start Scan**. The list can stay empty at first. The crawl is finished when the red spider count at the bottom right goes back to 0.

While it runs, watch the **Sites** tree grow. Compare it with your list of three places that accept input. Did ZAP find them all?

!!! question "Think about it"

    You set a limit of two minutes. What does that do to your audit, and where should you mention it?

??? success "Answer"

    ZAP may have missed parts of the shop. Limits like this belong in the report, so that nobody reads "no more problems found" as "no more problems exist".

## Read what ZAP heard

Click the **Alerts** tab.

!!! success "You should see"

    About 8 alerts, with none rated High. Your numbers may differ a little.

![Alerts tab listing eight passive alerts](../img/passive.jpg)

ZAP has not attacked anything yet. It only read the normal traffic of its own browser. This is the [passive scan](../glossary.md#passive-scan){ .term }.

Open **Content Security Policy (CSP) Header Not Set** with the small arrow and click the line below it. Find these two values:

- **[Risk](../glossary.md#risk){ .term }:** how bad it would be. A red flag is High, orange is Medium, yellow is Low, and blue is Informational.
- **[Confidence](../glossary.md#confidence){ .term }:** how sure ZAP is.

Many of these alerts are about missing [headers](../glossary.md#http-header){ .term }. This type is easy for a tool: the header is in the response or it is not. Whether it matters is the harder question, and you will practise it in step 4.

<div class="quiz">
<p>Why could the passive scan not find the SQL injection in the search?</p>
<button type="button" data-why="The spider did find the search. Knowing the address is not enough.">The spider never found the search</button>
<button type="button" data-ok data-why="Normal traffic looks normal. The mistake only shows when someone sends unusual input, and a passive scan never does that.">It only reads normal traffic, and the problem shows only with unusual input</button>
<button type="button" data-why="ZAP can find it. It needs a different kind of scan.">ZAP cannot find SQL injection</button>
</div>
