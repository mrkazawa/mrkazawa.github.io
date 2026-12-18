# Security audit lab with ZAP

Audit a deliberately vulnerable web shop on your own laptop. You will set a scope, scan, prove one finding by hand, rate it, fix it, and test it again.

[Set up the lab](setup.md){ .md-button .md-button--primary }
[Start with step 1](lab/scope.md){ .md-button }

!!! danger "Only scan systems you own, or have written permission to test"

    An active scan sends real attacks. Doing that to someone else's website, including the university's, can be a crime (in Indonesia, see Article 30 of UU ITE), even if nothing breaks. Everything in this lab stays on your laptop.

## What you need

- A laptop with about 8 GB of memory and 6 GB of free disk space
- Docker
- A browser

Do the [setup](setup.md) before class, because it downloads about 1.2 GB.

## The plan

The whole lab takes about one hour.

| Part | What you do | Time |
| --- | --- | --- |
| [Background](background.md) | Learn what an audit is, and what a scanner can and cannot do | 10 min |
| [Set up the lab](setup.md) | Start the shop and ZAP | 5 min, plus the download |
| [1. Set the scope](lab/scope.md) | Tell ZAP what it may touch | 5 min |
| [2. Crawl the shop](lab/crawl.md) | Map the shop and read the first alerts | 10 min |
| [3. Run an active scan](lab/active-scan.md) | Send test attacks | 5 min |
| [4. Verify the findings](lab/verify.md) | Prove one finding, and dismiss another | 10 min |
| [5. Rate and write](lab/write.md) | Turn an alert into an audit finding | 5 min |
| [6. Fix and retest](lab/fix.md) | Patch one line and test again | 5 min |
| [7. Report and clean up](lab/report.md) | Save the ZAP report, stop the lab | 5 min |

Afterwards, [scan your own application](own-app.md) and do the [assignment](assignment.md). If you get stuck, see [Fix problems](troubleshooting.md).

Tested with ZAP 2.17.1, OWASP Juice Shop 20.5.0 and Docker Desktop on Windows 11, December 2026.
