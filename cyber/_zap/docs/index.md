# Security audit lab with ZAP

You will audit a web shop that is insecure on purpose, on your own laptop. ZAP, a security scanner, does the searching. You do the thinking: what is the rule, is this problem real, how bad is it, and how do we fix it?

[Start with the ideas](background.md){ .md-button .md-button--primary }
[Set up the lab](setup.md){ .md-button }

!!! danger "Only scan systems you own, or have written permission to test"

    An active scan sends real attacks. Doing that to someone else's website, including the university's, can be a crime (in Indonesia, see Article 30 of UU ITE), even if nothing breaks. Everything in this lab stays on your laptop.

## What you will be able to do

- Explain how an audit differs from a scan and from a [penetration test](glossary.md#penetration-test){ .term }
- Explain why injection happens, not only that it happens
- Decide whether a scanner's alert is real, and prove it
- Rate a problem and defend your rating
- Write a finding that a developer can fix and a manager can understand

## Learn the ideas

<div class="cards" markdown>
[**What a security audit is** Rules, evidence and the audit process](background.md){ .card .violet }
[**How web applications work** Requests, responses and why input is dangerous](web-basics.md){ .card .violet }
[**How injection works** Try it in the page and see the query change](injection.md){ .card .violet }
[**How scanners work** What ZAP can find, and what it cannot](scanners.md){ .card .violet }
</div>

## Do the lab

<div class="cards" markdown>
[**Set up the lab** Start the shop and ZAP](setup.md){ .card .teal }
[**1. Set the scope** Decide what may be tested](lab/scope.md){ .card .rose }
[**2. Crawl the shop** Map it and read the first alerts](lab/crawl.md){ .card .rose }
[**3. Run an active scan** Send test attacks](lab/active-scan.md){ .card .rose }
[**4. Verify the findings** Separate facts from suspicions](lab/verify.md){ .card .rose }
[**5. Rate and write** Turn an alert into a finding](lab/write.md){ .card .rose }
[**6. Fix and retest** Remove the cause and prove it](lab/fix.md){ .card .rose }
[**7. Report and clean up** Save your work](lab/report.md){ .card .rose }
</div>

## Work on your own

<div class="cards" markdown>
[**Investigate more alerts** Three cases without instructions](investigate.md){ .card .amber }
[**Scan your own application** Use the same method on your project](own-app.md){ .card .amber }
[**Assignment** Write a short audit report](assignment.md){ .card .amber }
</div>

## How to read these pages

Words with a small question mark, like [vulnerability](glossary.md#vulnerability){ .term }, open a short explanation. All of them are in the [glossary](glossary.md).

Boxes have different colours, so you can see where each text belongs. A green box is a command for your terminal:

``` { .text .cmd }
docker compose version
```

The `$` is the prompt. It only shows where a command starts, so do not type it. The copy button leaves it out.

A blue box is text to type into ZAP:

``` { .text .zap }
http://juice-shop:3000
```

Click a picture to enlarge it. You can zoom in and out, and drag it to move around.

Before many steps there is a **Think first** question. Decide on an answer before you open it. Guessing wrong and finding out why teaches more than reading the answer.

*Tested with ZAP 2.17.1, OWASP Juice Shop 20.5.0 and Docker Desktop on Windows 11, December 2026.*
