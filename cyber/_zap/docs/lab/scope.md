# 1. Set the scope

<div class="goal" markdown>
**You will learn** why an auditor agrees the limits first, and how a tool can enforce them.
</div>

## Why this comes first

The same scan can be a job or a crime. The difference is permission, and the [scope](../glossary.md#scope){ .term } is that permission in writing. A real one answers:

- **What** may be tested, and what may not?
- **How?** Are active attacks allowed?
- **When**, and who do you call if something breaks?

!!! question "Think first"

    A company lets you test `shop.example.com`. The shop's payment page belongs to another company, a payment provider. May you scan it?

??? success "Answer"

    No. The company can only give permission for what it owns. Scanners follow links, so a tool can walk into someone else's system without you noticing. This is why you set a technical limit too, and do not only promise to be careful.

## Write the scope as a pattern

In ZAP, the scope is a [regular expression](../glossary.md#regular-expression){ .term }, a pattern that matches addresses.

1. In the tree on the left, double-click **Default Context**. The **Session Properties** window opens. A *context* is ZAP's word for "the application I am testing".
2. On its left side, click **1: Include in Context**.
3. Click **Add…**, type this pattern, and click **Add**.

    ``` { .text .zap }
    http://juice-shop:3000.*
    ```

    The `.*` at the end means "and anything after it". Without it, only the first page would be in scope.

    ![Session Properties window with the pattern in the list](../img/scope.jpg){ width="610" }

4. Click **OK**.
5. At the top left, change **Standard Mode** to **Protected Mode**. ZAP now refuses to attack anything outside your scope.

## Test the protection

Do not trust a safety control that you have never seen working. Auditors test controls, including their own.

1. Open **Tools → AJAX Spider…**
2. In **Starting Point**, type an address that is not in your scope. This one is your own laptop:

    ``` { .text .zap }
    http://host.docker.internal:3000
    ```

3. Before you click, predict what will happen. Then click **Start Scan**.

!!! success "You should see"

    "The starting point is not allowed in 'Protected' mode." Click **OK**, then **Cancel**.

![ZAP refuses to start because the starting point is not allowed in Protected mode](../img/refused.jpg){ width="662" }

That address leads to the same shop, through another name. ZAP still refuses, because it compares the address with your pattern. It does not know what is behind it.

<div class="quiz">
<p>Which pattern would be a mistake if you only have permission for the shop?</p>
<button type="button" data-why="This one is fine. It matches the shop and everything below it.">http://juice-shop:3000.*</button>
<button type="button" data-ok data-why="It matches every http address there is, so Protected Mode would allow attacks on anything.">http://.*</button>
<button type="button" data-why="This one is narrower than you need, but safe. It matches only the rest folder of the shop.">http://juice-shop:3000/rest.*</button>
</div>
