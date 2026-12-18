# Assignment

Submit a short audit report about Juice Shop or your own application. Do not audit anything else.

## What to submit

1. **Scope and permission:** what you tested, when, with which tool version, and who owns it. Include what you did **not** test.
2. **Three verified findings** in the [audit format](lab/write.md#write-it-in-audit-format), each with a screenshot of your own check, not only of ZAP. If you use Juice Shop, only one of them may be the SQL injection from this lab.
3. **One alert you dismissed,** and why.
4. **A CVSS v4.0 score** for each finding, with the vector and your reasons.
5. **The order** in which you would fix them, and why.
6. The ZAP report as an attachment.

## Explain your thinking

Add a short answer to each question, in your own words:

- For one finding, which other explanation did you consider, and how did you rule it out?
- Which important problem could ZAP **not** have found in this application, and how would you test for it?

## Template for each finding

``` { .text .edit title="Copy this and fill it in" }
Title:
Condition (what is wrong, and where):
Evidence (steps to repeat it, screenshot):
Criteria (which rule it breaks):
Cause:
Effect:
CVSS v4.0 score and vector:
Recommendation:
How to retest:
```

## Before you submit

- Can a classmate repeat your evidence, using only your text?
- Does each recommendation remove the cause?
- Did you claim only what you proved?

To practise CVSS rating first, try [Patch or Panic?](https://mrkazawa.github.io/cyber/cvss/)
