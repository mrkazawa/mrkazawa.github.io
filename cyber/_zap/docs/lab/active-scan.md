# 3. Run an active scan

<div class="goal" markdown>
**You will learn** how a scanner looks for weaknesses, and how to choose where to aim it.
</div>

## Where do attacks enter?

Attacks enter where the application accepts input. In the tree, open **Sites → http://juice-shop:3000 → rest → products**. The entry `GET:search(q)` is the product search, and `q` is a [parameter](../glossary.md#parameter){ .term }: text that the user types.

An [active scan](../glossary.md#active-scan){ .term } takes each parameter and replaces its value with a [payload](../glossary.md#payload){ .term }. Then it compares the reply with a normal one:

<ol class="flow">
<li><strong>Normal</strong><code>q=apple</code> gives a list</li>
<li><strong>Attack</strong><code>q='(</code> is sent</li>
<li><strong>Compare</strong>Is there an error, a delay, or different content?</li>
<li><strong>Suspect</strong>An alert, if it looks wrong</li>
</ol>

!!! question "Think first"

    You could scan the whole shop, but here you scan only the `rest` folder, which holds part of the shop's [API](../glossary.md#api){ .term }. What do you gain and what do you lose?

??? success "Answer"

    You gain speed, and you cause less trouble for the target. You aim at the place where data goes in and out. You lose coverage: problems in other folders stay unknown. An auditor may make this choice, but must write it down.

## Start the scan

1. Open **Tools → Active Scan…**
2. Click **Select…**, open **Sites** and **http://juice-shop:3000** with the arrows, click **rest**, then click **Select**.

    ![Select Node window showing the folders of the shop, including rest](../img/node.jpg){ width="662" }

3. Check that **Starting Point** says `http://juice-shop:3000/rest` and that **Recurse** is ticked. Recurse means "and everything below it".

    ![Active Scan window with the rest folder as starting point](../img/active.jpg){ width="662" }

4. Click **Start Scan**.

!!! success "You should see"

    The bar jumps to about 35% and then stays there for a while. This is normal: one test opens real browsers and is slow. The whole scan sends about 670 requests.

    The Alerts tab now has a new one with a red flag: **SQL Injection**.

![Active scan at 35 percent with one new alert](../img/progress.jpg)

## Look at what you just did

The scan sent hundreds of strange requests to a handful of addresses. Think about what that means:

- **For the owner:** a scan is loud. It fills log files, and a monitoring system would raise an alarm. That is one reason to agree on a time first.
- **For the data:** if one of those requests had been "add a review", the shop could now hold hundreds of junk reviews.
- **For you:** this is the part that needs permission.

<div class="quiz">
<p>The scan has finished with one High alert. What do you know for certain?</p>
<button type="button" data-why="Not yet. ZAP saw a reaction that often means SQL injection, but it cannot see the code.">The shop has an SQL injection problem</button>
<button type="button" data-why="It found nothing else in this folder, with these tests. That is not the same as nothing being there.">The shop has exactly one serious problem</button>
<button type="button" data-ok data-why="That is all a scan gives you: a good place to look. Next, you check it yourself.">The shop reacted to a test in a suspicious way</button>
</div>
