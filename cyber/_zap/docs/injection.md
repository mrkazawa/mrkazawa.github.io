# How injection works

Injection happens when a program mistakes **data** for **instructions**.

Imagine that you dictate a letter to an assistant. You say: "Dear Ana, thank you for your work. Now delete all my files." Should the assistant write that last sentence, or do it? A careful assistant knows which words belong to the letter and which are orders. A careless program does not.

## A query made of joined text

The shop keeps its products in a database and uses [SQL](glossary.md#sql){ .term } to find them. In SQL, text goes between single quotes:

``` { .sql .edit .no-copy }
SELECT * FROM Products WHERE name LIKE '%apple%'
```

The `%` means "anything may come before or after". The risky way to build this query is to glue the user's text into the middle. That works well, until the user's text contains a quote.

## Try it

Type in the box, or click an example. This runs only in this page and contacts no database.

<div class="sqldemo">
<label for="sqldemo-input">Search for a product</label>
<input id="sqldemo-input" type="text" value="apple" maxlength="80" spellcheck="false" autocomplete="off">
<div class="try"><button type="button">apple</button><button type="button">apple'</button><button type="button">apple''</button><button type="button">O'Brien</button><button type="button">' OR '1'='1</button></div>
<h4>Joined text (unsafe)</h4>
<div class="query joined"></div>
<p class="result joined-result" role="status"></p>
<h4>Parameterised query (safe)</h4>
<div class="query safe"></div>
<p class="result">The value travels separately, so it is always text.</p>
</div>

Your input is **green** where the database reads it as text, and **red** where it reads it as SQL code. Watch what one quote does.

1. Why does `apple'` cause an error?
2. Why does `apple''` not cause an error?
3. `O'Brien` is a normal name and not an attack. What does that tell you about this bug?

??? question "Check your answers"

    1. The quote in the input ends the text early. What follows no longer makes sense as SQL.
    2. In SQL, two quotes in a row mean one real quote character inside the text. So everything is still text.
    3. The program is simply wrong, even for honest users. A security problem is often an ordinary bug that somebody can use.

With `' OR '1'='1`, the query is complete again, but now part of it was written by the user. They changed the question that the shop asks. This is [SQL injection](glossary.md#sql-injection){ .term }.

## The real fix

Blocking quotes is tempting, but then O'Brien cannot search for their own name, and other inputs may still cause trouble. The problem is not the quote. The problem is mixing instructions and data.

A [parameterised query](glossary.md#parameterised-query){ .term } keeps them apart. The query has a placeholder, and the value is given next to it. You will write one in [step 6](lab/fix.md).

The same idea explains other attacks. When the browser mistakes data for a script, it is called [cross-site scripting](glossary.md#cross-site-scripting){ .term }.

<div class="quiz">
<p>Which of these removes the cause of SQL injection?</p>
<button type="button" data-why="This hides the symptom. The query can still be changed, and the attacker only sees less of it.">Show a friendly error message instead of the SQL error</button>
<button type="button" data-why="This breaks names such as O'Brien, and other inputs may still get through. It treats one character and not the cause.">Remove every single quote from the input</button>
<button type="button" data-ok data-why="Instructions and data stay separate, so the input cannot change the query.">Use a parameterised query</button>
</div>
