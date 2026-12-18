# 6. Fix and retest

Your copy of the shop is yours to change, so you can test your own recommendation.

## Fix the code

1. Copy the search code out of the container, into your `zap-lab` folder:

    ```
    docker compose cp juice-shop:/juice-shop/build/routes/search.js .
    ```

2. Open `search.js` in a text editor and search for `SELECT * FROM Products`. The start of that line is:

    ``` { .js .no-copy }
    models.sequelize.query(`SELECT * FROM Products WHERE ((name LIKE '%${criteria}%' OR description LIKE '%${criteria}%') AND deletedAt IS NULL) ORDER BY name`)
    ```

    This is the cause: `${criteria}` puts the user's text straight into the query.

3. Replace the whole line with this one. Use the copy button, because the line is long:

    ``` js
    models.sequelize.query(`SELECT * FROM Products WHERE ((name LIKE :term OR description LIKE :term) AND deletedAt IS NULL) ORDER BY name`, { replacements: { term: `%${criteria}%` } })
    ```

    The query now has a placeholder, `:term`. The database library fills it in and makes sure it is treated as text. Do not change the next line, which starts with `.then`.

4. Save the file and copy it back:

    ```
    docker compose cp search.js juice-shop:/juice-shop/build/routes/search.js
    ```

5. Restart the shop:

    ```
    docker compose restart juice-shop
    ```

## Test it again

Wait a few seconds and open the three addresses again:

| Address | Before | After the fix |
| --- | --- | --- |
| [`q=apple`](http://localhost:3000/rest/products/search?q=apple) | Products | The same products, so the search still works |
| [`q=apple'`](http://localhost:3000/rest/products/search?q=apple%27) | Error 500 | Empty list, no error |
| [`q=apple''`](http://localhost:3000/rest/products/search?q=apple%27%27) | Empty list | Empty list |

Always test the normal case too. A fix that breaks the search is not a fix.

??? failure "The shop does not start after my change"

    There is probably a typing mistake in `search.js`. This command shows the error:

    ```
    docker compose logs juice-shop
    ```

    To get the original shop back without losing your ZAP results, run:

    ```
    docker compose up -d --force-recreate --no-deps juice-shop
    ```

??? tip "Optional: retest with ZAP"

    Run **Tools → Active Scan…** again on `rest`. ZAP keeps the old SQL Injection alert in the list, because it records what it found earlier. In our test, the second scan raised no new SQL Injection alert. It did add some blue, informational **User Agent Fuzzer** entries, which are not vulnerabilities.
