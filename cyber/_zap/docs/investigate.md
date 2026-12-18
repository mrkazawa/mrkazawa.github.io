# Investigate more alerts

Here you get questions instead of steps. For each case, decide: **is it true, does it matter here, and what would you write?** There can be more than one good answer, if your evidence supports it.

Keep the lab running, and use what you learned in [step 4](lab/verify.md).

## Case 1: Content Security Policy (CSP) Header Not Set

- Look at the headers of the shop's main page. Is ZAP right?
- What would a [Content Security Policy](glossary.md#content-security-policy){ .term } protect against?
- Can an attacker do something with this problem alone?

??? tip "Hint"

    You used `curl` to read headers in step 4. Search the output for the name of the header.

??? success "One possible answer"

    It is true: the main page has no such header. But a missing policy does not let anyone in. It means that one layer of [defence in depth](glossary.md#defence-in-depth){ .term } is missing, so another mistake would do more damage. Report it, with a lower rating than the SQL injection.

## Case 2: Private IP Disclosure

- Open the alert and read its **Evidence**. Where does the address come from?
- Is it an address on your network, or in this lab?
- What could an attacker learn from a real internal address?

??? tip "Hint"

    Compare the address with your own. Use `ipconfig` on Windows, `ifconfig` on Mac, or `ip addr` on Linux. Then read the text around the address in the **Response** panel. What is this data for?

??? success "One possible answer"

    The shop's configuration contains addresses such as `192.168.99.100`. They are example settings that come with the software, and not your network, so the alert has little value here. In a real company the same alert could help an attacker draw a map of the inside, so you still check each time.

## Case 3: an error page that says too much

ZAP gave you no alert with this name. Open this address in your browser:

<http://localhost:3000/rest/products>

- The status code is 500 again. Is this SQL injection?
- What does the page tell a stranger about the software?
- Does your fix from [step 6](lab/fix.md) change it?

??? tip "Hint"

    Look for product names, version numbers and folder names.

??? success "One possible answer"

    It is not injection. The shop has no function at this address, and it handles that badly. This shows why a 500 alone does not prove SQL injection. The page does reveal the framework, its version, and the paths of files on the server, which help an attacker plan. A general error page for users and a detailed log for developers would fix it. Changing the search query does not.

## Write one of them down

Choose a case and write it in the [audit format](lab/write.md#write-it-in-audit-format). If you decide that it is not worth reporting, write down why. That is also audit work.
