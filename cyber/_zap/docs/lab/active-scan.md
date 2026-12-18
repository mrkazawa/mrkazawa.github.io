# 3. Run an active scan

In the tree, open **Sites → http://juice-shop:3000 → rest → products**. The entry `GET:search(q)` is the product search, and `q` is text that the user types. Places that accept input are where attacks enter, so you will scan the `rest` folder.

1. Open **Tools → Active Scan…**
2. Click **Select…**, open **Sites** and **http://juice-shop:3000** with the arrows, click **rest**, then click **Select**.

    ![Select Node window showing the folders of the shop, including rest](../img/node.jpg){ width="662" }

3. Check that **Starting Point** says `http://juice-shop:3000/rest` and that **Recurse** is ticked.

    ![Active Scan window with the rest folder as starting point](../img/active.jpg){ width="662" }

4. Click **Start Scan**.

!!! success "You should see"

    The bar jumps to about 35% and then stays there for almost a minute. This is normal: one test opens real browsers and is slow. The whole scan takes a little over a minute and sends about 670 requests.

    The Alerts tab now has a new one with a red flag: **SQL Injection**.

![Active scan at 35 percent with one new alert](../img/progress.jpg)
