# 5. Rate and write

<div class="goal" markdown>
**You will learn** how to defend a rating, and how to write a finding that gets fixed.
</div>

## Why rate it yourself

ZAP's "High" is a general label for this type of problem. It does not know this shop. [CVSS](../glossary.md#cvss){ .term } asks the same questions for every problem, so that others can check how you reached your number.

## Rate the finding

Answer these in your own words first:

1. Can the attack be done over the internet, or must the attacker sit at the machine?
2. Does it work every time, or only with luck or special conditions?
3. Does the attacker need to log in? Must a victim click something?
4. Could the attacker **read** data? **Change** it? **Stop** the shop? Which of these can you support with evidence?

Then enter your answers in the [FIRST calculator](https://www.first.org/cvss/calculator/4.0) (CVSS v4.0).

??? success "Compare with our rating"

    | Metric | Value | Reason |
    | --- | --- | --- |
    | Attack Vector | Network | The search is reached over the web |
    | Attack Complexity, Attack Requirements | Low, None | It works every time, with no special conditions |
    | Privileges, User Interaction | None, None | No login, and no victim needs to click |
    | Confidentiality | High | The query can be changed, so other tables could be read. This is a judgement: we did not read them. |
    | Integrity, Availability | None, None | We have no evidence of changing data or stopping the shop |
    | Subsequent systems | None | No other system is connected |

    **Score: 8.7, High.** [Open the calculator with these values](https://www.first.org/cvss/calculator/4.0#CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N).

You may choose different values if you can defend them. The reasons matter more than the number.

!!! question "Think about it"

    The same problem exists in two shops. One is this training lab. The other holds the addresses of 100,000 customers. Is the CVSS score different? Is the [risk](../glossary.md#risk){ .term } different?

??? success "Answer"

    With the answers above, the score is the same, because it describes the weakness. The risk is very different, because it also depends on what could be lost. Say both in a report.

## Write for two readers

A developer needs to know **where** it is and **how to fix it**. A manager needs to know **why they should care**. The audit format serves both, because each part answers one question.

| Part | Question | Who needs it most? |
| --- | --- | --- |
| **Condition** | What is wrong? | Developer |
| **[Criteria](../glossary.md#audit-criteria){ .term }** | What should it be? | Both |
| **Cause** | Why did it happen? | Developer |
| **Effect** | So what? | Manager |
| **Recommendation** | What should be done? | Both |

## Write it in audit format

Write the five parts for the SQL injection yourself before you open the example. Two or three sentences for each part are enough.

``` { .text .edit title="Copy this and fill it in" }
Title:
Condition:
Criteria:
Cause:
Effect:
Recommendation:
```

??? example "Example finding"

    | Part | Example |
    | --- | --- |
    | **Title** | SQL injection in the product search |
    | **Condition** | The `q` parameter of `/rest/products/search` is placed directly into an SQL query. Evidence: `apple'` gives a 500 SQLite syntax error, and `apple''` does not (screenshots). |
    | **Criteria** | OWASP Top 10:2025, A05 Injection. User input must be kept separate from commands. |
    | **Cause** | The query is built by joining text instead of using parameters. |
    | **Effect** | Anyone on the internet could read data from the database without logging in, possibly including customer accounts. CVSS v4.0: 8.7 (High). |
    | **Recommendation** | Use parameterised queries here, and check the other queries for the same mistake. Show a general error message instead of database details. |

Now check your own version:

- Could a developer who never met you find the exact place?
- Do you say "could read" when you did not actually read it?
- Does the recommendation remove the cause, or only hide the error?

<div class="quiz">
<p>Which sentence is a good Effect?</p>
<button type="button" data-why="This is the condition again. It does not say what could happen because of it.">The q parameter is vulnerable to SQL injection</button>
<button type="button" data-ok data-why="It says who could do what, and it does not claim more than you proved.">Anyone on the internet could read data from the database without logging in</button>
<button type="button" data-why="This is dramatic and has no evidence. If one sentence is exaggerated, readers doubt the others too.">Hackers will steal everything and the company will go bankrupt</button>
</div>
