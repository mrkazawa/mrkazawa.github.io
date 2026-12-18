# Background

A **security audit** compares a system with an agreed set of rules and reports the gaps, with evidence. The rules are called *criteria*. They might be a company policy, ISO 27001, or the OWASP Top 10, a well-known list of web application risks.

## Audit, scan and penetration test

Scanning is one step of an audit. It is not the same as the audit.

| Activity | Question it answers |
| --- | --- |
| Vulnerability scan | What might be wrong? A tool checks for known problems automatically. |
| Penetration test | How far could an attacker get? A person exploits the weaknesses. |
| Security audit | Does this system meet the rules? A person collects evidence and reports the gaps. |

## The audit process

You will follow these seven steps in the lab:

1. **Scope:** agree what may be tested, and get permission.
2. **Criteria:** choose the rules. Here, the OWASP Top 10.
3. **Scan:** let a tool find possible problems.
4. **Verify:** check by hand which ones are real.
5. **Rate:** decide how serious each one is.
6. **Recommend:** say how to fix it.
7. **Retest:** check that the fix works.

## ZAP, the scanner

ZAP is a free, open-source scanner for web applications. It works in two ways:

- **Passive scan:** ZAP reads the normal traffic and looks for problems, such as missing security headers. It sends nothing harmful.
- **Active scan:** ZAP sends attack strings to every input it found and watches how the application reacts.

## OWASP Juice Shop, the target

Juice Shop is a web shop that is insecure on purpose, made for training. It is the system you audit.
