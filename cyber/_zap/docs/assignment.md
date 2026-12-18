# Assignment

Submit a short audit report about Juice Shop or your own application. Do not audit anything else.

## What to submit

1. **Scope and permission:** what you tested, when, with which tool version, and who owns it.
2. **Three verified findings** in the [audit format](lab/write.md#write-it-in-audit-format), each with a screenshot of your own check, not only of ZAP. If you use Juice Shop, only one of them may be the SQL injection from this lab.
3. **One alert you dismissed,** and why.
4. **A CVSS v4.0 score** for each finding, with the vector and your reasons.
5. **The order** in which you would fix them.
6. The ZAP report as an attachment.

## Template for each finding

```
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

To practise CVSS rating first, try [Patch or Panic?](https://mrkazawa.github.io/cyber/cvss/)
