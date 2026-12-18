# 6. Fix and retest

<div class="goal" markdown>
**You will learn** how to remove a cause instead of a symptom, and how to prove that a fix works.
</div>

An external auditor normally does not change the system. They recommend, and the developers fix. Here the shop is yours, so you can play both roles and test your own recommendation.

## Choose a fix

!!! question "Think first"

    A team suggests three fixes. Which one removes the cause? What is wrong with the others?

    1. Delete every quote from the search text.
    2. Show "Something went wrong" instead of the database error.
    3. Send the search text separately from the query.

??? success "Answer"

    The third one, a [parameterised query](../glossary.md#parameterised-query){ .term }. The first breaks names such as O'Brien and only blocks one character. The second hides the problem from you and from honest users, while the query can still be changed. It is still useful as a second layer, which is called [defence in depth](../glossary.md#defence-in-depth){ .term }.

## Find the cause

1. Copy the search code out of the container, into your `zap-lab` folder:

    ``` { .text .cmd }
    docker compose cp juice-shop:/juice-shop/build/routes/search.js .
    ```

2. Open `search.js` in a text editor and search for `SELECT * FROM Products`. The start of that line is:

    ``` { .js .edit .no-copy title="The unsafe line" }
    models.sequelize.query(`SELECT * FROM Products WHERE ((name LIKE '%${criteria}%' OR description LIKE '%${criteria}%') AND deletedAt IS NULL) ORDER BY name`)
    ```

Find the part where the user's text enters. In JavaScript, `${criteria}` means "put the value of `criteria` here". The text is glued into the query before the database sees it, so the database cannot know which part came from the user.

## Fix it

1. Replace the whole line with this one. Use the copy button, because the line is long:

    ``` { .js .edit title="The safe line" }
    models.sequelize.query(`SELECT * FROM Products WHERE ((name LIKE :term OR description LIKE :term) AND deletedAt IS NULL) ORDER BY name`, { replacements: { term: `%${criteria}%` } })
    ```

    The query now has a placeholder, `:term`. The database library fills it in and makes sure it is treated as text. Do not change the next line, which starts with `.then`.

2. Save the file and copy it back:

    ``` { .text .cmd }
    docker compose cp search.js juice-shop:/juice-shop/build/routes/search.js
    ```

3. Restart the shop, so that it reads the new code:

    ``` { .text .cmd }
    docker compose restart juice-shop
    ```

## Test it again

A [retest](../glossary.md#retest){ .term } answers two questions: is the problem gone, and does everything else still work?

Predict the three results now that the code is fixed. Then wait a few seconds and open the addresses:

- [`q=apple`](http://localhost:3000/rest/products/search?q=apple)
- [`q=apple'`](http://localhost:3000/rest/products/search?q=apple%27)
- [`q=apple''`](http://localhost:3000/rest/products/search?q=apple%27%27)

??? success "Compare with your predictions"

    | Input | Before | After the fix |
    | --- | --- | --- |
    | `apple` | Products | The same products, so the search still works |
    | `apple'` | Error 500 | Empty list, no error |
    | `apple''` | Empty list | Empty list |

    Now `apple'` is only a strange product name that nobody sells.

If you had tested only `apple'`, you would not notice a fix that breaks the search for everyone.

<div class="quiz">
<p>You fixed this query. Is the shop now safe from SQL injection?</p>
<button type="button" data-why="You fixed one query. The same habit may have produced the same mistake in other places.">Yes, the retest passed</button>
<button type="button" data-ok data-why="You have proved that this one place is fixed. Developers often repeat a pattern, so recommend checking the others.">This query is, but the others must be checked too</button>
</div>

??? failure "The shop does not start after my change"

    There is probably a typing mistake in `search.js`. This command shows the error:

    ``` { .text .cmd }
    docker compose logs juice-shop
    ```

    To get the original shop back without losing your ZAP results, run:

    ``` { .text .cmd }
    docker compose up -d --force-recreate --no-deps juice-shop
    ```

??? tip "Optional: retest with ZAP"

    Run **Tools → Active Scan…** again on `rest`. ZAP keeps the old SQL Injection alert in the list, because it records what it found earlier. In our test, the second scan raised no new SQL Injection alert. It did add some blue, informational **User Agent Fuzzer** entries, which are not vulnerabilities.
