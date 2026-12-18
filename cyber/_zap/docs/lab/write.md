# 5. Rate and write

## Rate the finding

ZAP's "High" is a general label for this type of problem. Rate the finding for this system with CVSS v4.0, using the [NIST calculator](https://nvd.nist.gov/vuln-metrics/cvss/v4-calculator) or the [FIRST calculator with this example filled in](https://www.first.org/cvss/calculator/4.0#CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N).

| Metric | Value | Reason |
| --- | --- | --- |
| Attack Vector | Network | The search is reached over the web |
| Attack Complexity, Attack Requirements | Low, None | It works every time, with no special conditions |
| Privileges, User Interaction | None, None | No login, and no victim needs to click |
| Confidentiality | High | The query can be changed, so other tables could be read. This is a judgement: we did not read them. |
| Integrity, Availability | None, None | We have no evidence of changing data or stopping the shop |
| Subsequent systems | None | No other system is connected |

**Score: 8.7, High.** You may choose different values if you can defend them. The reasons matter more than the number.

## Write it in audit format

| Part | Example |
| --- | --- |
| **Title** | SQL injection in the product search |
| **Condition:** what is wrong? | The `q` parameter of `/rest/products/search` is placed directly into an SQL query. Evidence: `apple'` gives a 500 SQLite syntax error, and `apple''` does not (screenshots). |
| **Criteria:** what should it be? | OWASP Top 10:2025, A05 Injection. User input must be kept separate from commands. |
| **Cause:** why did it happen? | The query is built by joining text instead of using parameters. |
| **Effect:** so what? | Anyone on the internet could read data from the database without logging in, possibly including customer accounts. CVSS v4.0: 8.7 (High). |
| **Recommendation:** what to do? | Use parameterised queries here, and check the other queries for the same mistake. Show a general error message instead of database details. |
