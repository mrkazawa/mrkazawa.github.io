# 4. Verify the findings

A scanner gives you suspicions. An auditor reports facts, so now you check.

## Finding A: SQL Injection

1. In **Alerts**, open **SQL Injection** and click the line below it.
2. Read the details. Risk is High, but Confidence is **Low**. The evidence is only `HTTP/1.1 500 Internal Server Error`, and a server can fail for many reasons.
3. Look at the **Response** panel at the top right. The shop leaks its own database query, with ZAP's text `'(` inside it. The line starting with `"sql"` is strong evidence: the user's text became part of the SQL command.

    ![SQL Injection alert, with the response showing the SQLite error and the full SQL query](../img/sqli.jpg)

4. Repeat it without ZAP. Open these three addresses in your own browser:

    | Address | Result |
    | --- | --- |
    | [`…/search?q=apple`](http://localhost:3000/rest/products/search?q=apple) | A list of apple products. This is normal. |
    | [`…/search?q=apple'`](http://localhost:3000/rest/products/search?q=apple%27) | Error 500: `SQLITE_ERROR … syntax error` |
    | [`…/search?q=apple''`](http://localhost:3000/rest/products/search?q=apple%27%27) | No error, and an empty list. |

    ![Browser showing a 500 SQLITE_ERROR syntax error from Juice Shop](../img/error.jpg){ width="700" }

**Why this proves it:** in SQL, a single quote ends a piece of text. One quote breaks the query. Two quotes mean "a normal quote character", so the query works again. The database is reading the user's input as code.

!!! success "Verdict: confirmed"

    You have enough evidence, so stop here. An auditor proves that the problem exists and does not need to copy the customer table.

## Finding B: Missing Anti-clickjacking Header

Clickjacking hides your page inside another website to trick people into clicking. The `X-Frame-Options` header prevents it, and ZAP says it is missing.

1. Open the alert and look at its URL. It is not a page. It is `/socket.io/`, a background connection whose whole answer is the word `ok`.

    ![Missing Anti-clickjacking Header alert on a socket.io address whose response is the word ok](../img/clickjack.jpg)

2. Check the real page. In your terminal, run:

    === "Windows"

        ```
        curl.exe -I http://localhost:3000
        ```

    === "Mac and Linux"

        ```
        curl -I http://localhost:3000
        ```

3. Find the line `X-Frame-Options: SAMEORIGIN`. The page that people see is protected.

!!! info "Verdict: not reported as a problem"

    ZAP is right that the header is missing there, but nobody can click on the word "ok". Write down why you dismissed it, so that someone else can check your decision.

## Try it yourself

The same `curl` output also tells you whether the *Content Security Policy* alert is real. Is there a `Content-Security-Policy` line?
