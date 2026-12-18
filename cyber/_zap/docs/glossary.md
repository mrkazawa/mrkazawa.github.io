# Glossary

Words with a small **?** open one of these explanations in a pop-up. You can also read them all here.

## Active scan

The scanner sends attack strings to every input it knows and studies the replies. It is like trying every door handle in a building, not only looking at the doors.

**Be careful:** it can create junk data or slow a system down, so it needs permission.

**Related:** [Passive scan](#passive-scan), [Payload](#payload), [Scope](#scope)

## AJAX

A page that loads data in the background, without reloading. When you scroll and new posts appear, that is AJAX. Scanners that only follow links miss much of this content, so they need a real browser.

**Related:** [Spider](#spider), [API](#api)

## API

An address made for programs, not for people. The shop's pages ask its API for products and get back data instead of a designed page.

**In this lab:** `/rest/products/search` is part of the shop's API.

**Related:** [Parameter](#parameter), [HTTP request and response](#http-request-and-response)

## Audit criteria

The rules you compare the system with. Without criteria, a finding is only an opinion. "I do not like this" becomes "this breaks rule A05".

**Examples:** a company policy, a law, [ISO 27001](#iso-27001), the [OWASP Top 10](#owasp-top-10)

## Broken access control

The application does not check who is allowed to do something. For example, you change the student number in the address and see another student's grades.

**Why it matters here:** scanners rarely find this, because they do not know who should see what. People must test it.

**Related:** [OWASP Top 10](#owasp-top-10)

## Clickjacking

An attacker puts your page, invisible, on top of their own page. You think you click "Play", but you really click "Delete my account" on the hidden page.

**Defence:** a [header](#http-header) that tells browsers not to show the page inside another site, such as `X-Frame-Options`.

## Confidence

How sure the scanner is that an alert is real. It says nothing about how bad the problem is. That is the [risk](#risk).

**Related:** [False positive](#false-positive)

## Container

A program packed with everything it needs, running separately from the rest of your laptop. You can delete it and start a fresh copy at any time.

**In this lab:** the shop and ZAP each run in their own container, started by Docker.

**Related:** [Localhost and port](#localhost-and-port)

## Content Security Policy

A [header](#http-header) with a list of places a page may load scripts from. If an attacker manages to insert a script that the policy does not allow, the browser refuses to run it.

It is a second layer of defence. A missing policy is a weakness, but not an attack by itself.

**Related:** [Cross-site scripting](#cross-site-scripting), [Defence in depth](#defence-in-depth)

## CORS

Browsers normally stop one website from reading data from another. CORS is how a site makes exceptions. `Access-Control-Allow-Origin: *` means "any website may read this".

That is fine for public data, and can be a problem for private data.

**Related:** [HTTP header](#http-header)

## Cross-site scripting

Also called XSS. The application shows user input as part of the page without cleaning it, so an attacker's text runs as a script in other people's browsers.

It is injection too: the browser, not the database, mistakes data for code.

**Related:** [SQL injection](#sql-injection), [Content Security Policy](#content-security-policy)

## CVSS

The Common Vulnerability Scoring System. You answer fixed questions, such as "Does the attacker need to log in?", and get a score from 0 to 10. Two auditors who give the same answers get the same score.

**Remember:** the score measures severity, not the whole [risk](#risk) for a particular company.

## CWE

A numbered list of types of software mistakes. CWE-89 is SQL injection. It lets people and tools talk about the same mistake without confusion.

**Not the same as CVE:** a CVE number is one specific problem in one specific product.

## Defence in depth

Several layers of protection, so that one mistake is not a disaster. A house has a lock, a light and a dog.

**In this lab:** fix the query, hide database errors, and limit what the database user may do.

## Evidence

Proof that another person can check: the exact address, what you did, what came back, and a screenshot. If nobody can repeat it, it is weak evidence.

**Related:** [False positive](#false-positive)

## Exploit

Using a weakness to actually do harm, such as reading the customer table. An auditor usually only proves that the weakness exists.

**Related:** [Vulnerability](#vulnerability), [Penetration test](#penetration-test)

## False positive

An alert about a problem that is not really a problem, like a smoke alarm reacting to toast. Reporting one without checking costs the developers time, and costs you their trust.

The opposite is a **false negative**: a real problem that the scanner missed. A clean scan does not prove that a system is safe.

**Related:** [Confidence](#confidence), [Evidence](#evidence)

## HTTP header

Extra information sent with every web request and response, before the content itself. Think of the writing on the envelope, not the letter inside. Some headers switch on protections in the browser.

**Related:** [HTTP request and response](#http-request-and-response), [Content Security Policy](#content-security-policy)

## HTTP request and response

The conversation between a browser and a server. The browser asks (request) and the server answers (response). Every page you open is made of many of these.

**Related:** [Status code](#status-code), [HTTP header](#http-header), [Parameter](#parameter)

## ISO 27001

An international standard for managing information security in an organisation. Companies can be certified against it. An external auditor then checks whether they really follow it.

**Related:** [Audit criteria](#audit-criteria), [Security audit](#security-audit)

## Localhost and port

`localhost` means "this same computer". A port is a numbered door, so that several programs can share one computer. `localhost:3000` is door 3000 on your own laptop.

**In this lab:** inside a [container](#container), `localhost` means the container, not your laptop.

## OWASP Top 10

A list of the ten most important risks for web applications, made by a non-profit community and updated every few years. In the 2025 edition, A05 is Injection.

**Related:** [Audit criteria](#audit-criteria), [SQL injection](#sql-injection)

## Parameter

A piece of input sent to an application. In `search?q=apple`, the parameter is `q` and its value is `apple`. The user controls the value, so the application must not trust it.

**Related:** [Payload](#payload), [Trust boundary](#trust-boundary)

## Parameterised query

A database query with a placeholder. The developer gives the query and the user's value separately, so the value cannot become part of the command.

It is like a form with a box: whatever you write in the box, you cannot change the questions on the form.

**Related:** [SQL injection](#sql-injection)

## Passive scan

The scanner only reads traffic that is already passing by. It sends nothing extra, like an inspector who looks but does not touch.

**Related:** [Active scan](#active-scan)

## Payload

The text a tester or attacker sends to see if something breaks. It can be tiny: one single quote `'` is a payload.

**Related:** [Parameter](#parameter), [SQL injection](#sql-injection)

## Penetration test

A person with permission tries to break in, as a real attacker would, to show how far they can get.

**Related:** [Security audit](#security-audit), [Exploit](#exploit)

## Regular expression

A pattern that describes text. In a pattern, `.*` means "anything, any length". So `http://juice-shop:3000.*` matches every address that begins with `http://juice-shop:3000`.

## Retest

Checking again after a fix. You test two things: the problem is gone, and the normal function still works. The second part is also called a **regression test**.

**Related:** [Evidence](#evidence)

## Risk

How much a problem matters. It combines how likely it is to happen and how bad it would be. The same weakness is a small risk in a test system and a big one in a bank.

**Related:** [CVSS](#cvss), [Vulnerability](#vulnerability)

## Scope

The written agreement about what may be tested, how, and when. Everything outside it is off limits, even if it looks easy to break.

**Related:** [Security audit](#security-audit), [Active scan](#active-scan)

## Security audit

Comparing a system with agreed rules, and reporting the gaps with evidence. Like a financial audit, its value comes from being independent and repeatable.

**Related:** [Audit criteria](#audit-criteria), [Evidence](#evidence), [Penetration test](#penetration-test)

## Spider

Also called a crawler. A program that opens a site and follows everything it can find, to make a map. Search engines use spiders too.

**Related:** [AJAX](#ajax)

## SQL

The language used to ask a database for data. `SELECT * FROM Products` means "give me everything in the Products table". Text in SQL is written between single quotes.

**Related:** [SQL injection](#sql-injection)

## SQL injection

User input becomes part of a database command. The application meant to ask "find products named X", but the attacker writes an X that changes the question.

**Cause:** the query is built by joining pieces of text. **Fix:** a [parameterised query](#parameterised-query).

**Related:** [SQL](#sql), [Payload](#payload), [OWASP Top 10](#owasp-top-10)

## Status code

A three-digit number that says how a request went. Codes that start with 2 mean success, with 4 a mistake in the request, and with 5 a failure in the server.

**In this lab:** 500 says that the server failed, but not why.

## Trust boundary

The line between what you control and what you do not. Data that crosses it, such as anything from a browser, can be anything at all, and must be handled with care.

**Related:** [Parameter](#parameter)

## Vulnerability

A weakness that someone could use to cause harm. An unlocked window is a vulnerability. The burglar climbing in is an [exploit](#exploit).

**Related:** [Risk](#risk)
