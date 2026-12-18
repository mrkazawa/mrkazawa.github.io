# What a security audit is

Imagine a restaurant inspection. The inspector does not say "this kitchen feels dirty". They have a list of rules, they measure the fridge, they write down 12 °C, and they say which rule that breaks. A [security audit](glossary.md#security-audit){ .term } does the same for a system.

Three things make it an audit:

- **[Criteria](glossary.md#audit-criteria){ .term }:** the rules are agreed first. They might be a company policy, [ISO 27001](glossary.md#iso-27001){ .term } or the [OWASP Top 10](glossary.md#owasp-top-10){ .term }.
- **[Evidence](glossary.md#evidence){ .term }:** every claim can be checked by someone else.
- **Independence:** the auditor reports what is there, not what people hope is there.

## Audit, scan and penetration test

These words are often mixed up. Each one answers a different question.

| Activity | Question it answers | Who does the work |
| --- | --- | --- |
| Vulnerability scan | What might be wrong? | Mostly a tool |
| [Penetration test](glossary.md#penetration-test){ .term } | How far could an attacker get? | Mostly a person, who attacks with permission |
| Security audit | Does this system meet the rules? | A person, who may use scans and tests as evidence |

A scan can be part of an audit, but a scan report is not an audit report. The tool does not know your rules, your business, or whether its own alerts are true.

<div class="quiz">
<p>A company sends you a 200-page scanner report and says "here is our security audit". What is missing?</p>
<button type="button" data-why="More pages do not help. Nobody has checked whether the alerts are true, or which rules matter.">More pages, with every alert explained</button>
<button type="button" data-ok data-why="Somebody must compare the results with agreed rules and check the evidence. Without that, it is a list of suspicions.">Criteria, and a person who verified the results</button>
<button type="button" data-why="A second tool gives a second list of suspicions. It still needs to be checked against agreed rules.">A scan with a second tool</button>
</div>

## The audit process

<ol class="flow">
<li><strong>Scope</strong>What may be tested?</li>
<li><strong>Criteria</strong>Against which rules?</li>
<li><strong>Scan</strong>What might be wrong?</li>
<li><strong>Verify</strong>Is it true?</li>
<li><strong>Rate</strong>How bad is it?</li>
<li><strong>Recommend</strong>How do we fix it?</li>
<li><strong>Retest</strong>Is it really fixed?</li>
</ol>

The order matters. Without a [scope](glossary.md#scope){ .term }, you may break the law. Without verification, you waste the developers' time on [false positives](glossary.md#false-positive){ .term }. Without a [retest](glossary.md#retest){ .term }, "fixed" is only a promise.

## Vulnerability, exploit and risk

- A [vulnerability](glossary.md#vulnerability){ .term } is an unlocked window.
- An [exploit](glossary.md#exploit){ .term } is somebody climbing through it.
- The [risk](glossary.md#risk){ .term } depends on the house. An unlocked window in an empty shed matters less than one in a bank.

An auditor reports the window and the risk. There is no need to climb in and take the television to prove the point.

!!! question "Think about it"

    Choose an application you use every day. Who would be harmed if its data leaked? Who would be harmed if it stopped for a day? The answers are often different, and that is why risk depends on the situation.
