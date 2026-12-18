# How scanners work

ZAP is a free, open-source scanner for web applications. It is fast and never gets bored, but it does not understand your application. Knowing how it works tells you when to believe it.

## Three jobs

<ol class="flow">
<li><strong>Map</strong>A spider opens pages and collects addresses</li>
<li><strong>Listen</strong>The passive scan reads the normal traffic</li>
<li><strong>Poke</strong>The active scan sends attack strings</li>
</ol>

**Map.** A [spider](glossary.md#spider){ .term } visits the site and writes down every address and input. ZAP cannot test what it has not found, so a bad map means a bad scan.

**Listen.** ZAP sits between its browser and the shop, and sees every request and response. The [passive scan](glossary.md#passive-scan){ .term } reads them and looks for things such as missing headers.

**Poke.** The [active scan](glossary.md#active-scan){ .term } puts a [payload](glossary.md#payload){ .term } in each parameter and watches the reply. For SQL injection, it sends characters such as `'(` and looks for signs of trouble, for example an error.

## Try a tiny scanner

<div class="demo" data-demo="scanner">This demo needs JavaScript.</div>

## Why scanners make mistakes

A scanner sees only the outside. If the server fails, the scanner can guess why, but it cannot look at the code. That gives two kinds of mistake:

| | The problem is real | The problem is not real |
| --- | --- | --- |
| **ZAP reports it** | Good | [False positive](glossary.md#false-positive){ .term }: you waste time |
| **ZAP is silent** | False negative: you feel safe, but are not | Good |

The false negative is the dangerous one, because nothing tells you about it.

!!! question "Think first"

    A shop lets any logged-in user open `/orders/1001`, `/orders/1002` and so on, including other people's orders. Every page loads perfectly. Would a scanner report it?

??? success "Answer"

    Probably not. Nothing fails and no strange text is needed. The scanner does not know that order 1002 is not yours. This is [broken access control](glossary.md#broken-access-control){ .term }, and a person must test it.

## Risk and confidence

Every ZAP alert has two labels:

- **[Risk](glossary.md#risk){ .term }:** how bad it would be, if it is true.
- **[Confidence](glossary.md#confidence){ .term }:** how sure ZAP is that it is true.

<div class="quiz">
<p>ZAP shows one alert with High risk and Low confidence. What should you do?</p>
<button type="button" data-why="Low confidence means ZAP is not sure. It does not mean that the alert is wrong.">Ignore it, because ZAP is not sure</button>
<button type="button" data-why="High describes how bad it would be if it is true. You do not know yet whether it is true.">Report it at once, because it is High</button>
<button type="button" data-ok data-why="It could be serious and it is uncertain, so this is exactly where your own check is worth the most.">Check it by hand first</button>
</div>

You will meet exactly this alert in the lab.

## The target

You will scan [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/), a web shop that is insecure on purpose. It is made for training, so you can break it without harming anyone.
