# 4. Verify the findings

<div class="goal" markdown>
**You will learn** how to turn a suspicion into a fact, and how to dismiss an alert with good reasons.
</div>

A scanner gives you suspicions. An auditor reports facts. For each alert, ask three questions:

1. **Can I repeat it** without the tool?
2. **Is there another explanation** for what I see?
3. **Does it matter** in this place?

## Finding A: SQL Injection

### Read the evidence like a sceptic

In **Alerts**, open **SQL Injection** and click the line below it. Risk is High, but Confidence is **Low**. The evidence is only `HTTP/1.1 500 Internal Server Error`.

!!! question "Think first"

    A [status code](../glossary.md#status-code){ .term } of 500 means that the server failed. Think of two reasons for that which have nothing to do with SQL injection.

??? success "Some answers"

    The database is switched off. The text is too long. The address does not exist and the server handles that badly. A 500 says *that* it failed, not *why*, so ZAP is right to show Low confidence.

Now look at the **Response** panel at the top right, and find the line that starts with `"sql"`.

![SQL Injection alert, with the response showing the SQLite error and the full SQL query](../img/sqli.jpg)

The shop shows its own database query, with ZAP's text `'(` inside it. This is much stronger: the user's text became part of the [SQL](../glossary.md#sql){ .term } command.

### Design your own test

A good test has a normal case, a case that should fail, and a case that tells two explanations apart.

!!! question "Think first"

    You will search for `apple`, `apple'` and `apple''`. **If** the shop puts your text straight into the query, what should each one do? Write down your three predictions. If you are unsure, go back to [the query demo](../injection.md#try-it).

Now open the three addresses in your own browser:

- [`…/search?q=apple`](http://localhost:3000/rest/products/search?q=apple)
- [`…/search?q=apple'`](http://localhost:3000/rest/products/search?q=apple%27)
- [`…/search?q=apple''`](http://localhost:3000/rest/products/search?q=apple%27%27)

??? success "Compare with your predictions"

    | Input | Result | Why |
    | --- | --- | --- |
    | `apple` | A list of apple products | Normal text |
    | `apple'` | Error 500: `SQLITE_ERROR … syntax error` | One quote ends the text early and breaks the query |
    | `apple''` | No error, and an empty list | Two quotes mean one quote character, so the query works again. No product has that name. |

    ![Browser showing a 500 SQLITE_ERROR syntax error from Juice Shop](../img/error.jpg){ width="700" }

The third test is the important one. If the shop simply disliked quotes, two quotes would fail as well. But two quotes work, which is exactly the rule of SQL. So the database is reading the user's text as part of its command. This is [SQL injection](../glossary.md#sql-injection){ .term }.

!!! success "Verdict: confirmed"

    You have enough [evidence](../glossary.md#evidence){ .term }, so stop here. An auditor proves that the problem exists and does not need to copy the customer table.

## Finding B: Missing Anti-clickjacking Header

[Clickjacking](../glossary.md#clickjacking){ .term } hides your page inside another website to trick people into clicking. The `X-Frame-Options` [header](../glossary.md#http-header){ .term } prevents it, and ZAP says it is missing.

### Where is it missing?

Open the alert and look at its URL. It is not a page. It is `/socket.io/`, a background connection whose whole answer is the word `ok`.

![Missing Anti-clickjacking Header alert on a socket.io address whose response is the word ok](../img/clickjack.jpg)

!!! question "Think first"

    What would an attacker gain by hiding this "page" inside their own? And which page should you check instead?

### Check the page that people use

In your terminal, ask for only the headers of the main page. `curl` is a small program that sends one request, and `-I` means "headers only".

=== "Windows"

    ``` { .text .cmd }
    curl.exe -I http://localhost:3000
    ```

=== "Mac and Linux"

    ``` { .text .cmd }
    curl -I http://localhost:3000
    ```

Find the line `X-Frame-Options: SAMEORIGIN`. It means "only show this page inside my own site". The page that people see is protected.

!!! info "Verdict: not reported as a problem"

    ZAP is right that the header is missing there, but nobody can be tricked into clicking on the word "ok". Write down why you dismissed it, so that someone else can check your decision.

## What is the difference?

| | Finding A | Finding B |
| --- | --- | --- |
| Is ZAP's observation true? | Yes | Yes |
| Does it cause harm here? | Yes, it reaches the database | No, there is nothing to click |
| Decision | Report | Dismiss, and say why |

So "true" and "important" are two separate questions. A tool helps with the first. The second is your job.

<div class="quiz">
<p>A developer says: "Your SQL injection is a false positive, the 500 is just a crash." What is your best reply?</p>
<button type="button" data-why="The tool's label is not evidence, and this one even says Low confidence.">ZAP rated it High</button>
<button type="button" data-ok data-why="This is a result that the developer can repeat, and a simple crash does not explain it.">One quote fails, but two quotes work, and the error shows my text inside the query</button>
<button type="button" data-why="You do not need to do harm to prove the problem, and this may go beyond your scope.">I will download the customer table to prove it</button>
</div>

Want to practise on alerts without the answers? Try [Investigate more alerts](../investigate.md).
