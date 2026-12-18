# Scan your own application

You can use the same method on a web project of your own that runs on your laptop. This is where you learn the most, because you know how the code is supposed to behave.

!!! warning "Use a test copy"

    Use made-up data, and make a backup. An [active scan](glossary.md#active-scan){ .term } submits forms, so it can create junk records or delete data.

## Plan before you scan

Answer these on paper first:

1. What is the most valuable data in your application?
2. Where does it accept input? Include addresses and hidden fields, not only forms.
3. Who is allowed to do what?
4. Where do you expect a problem?

Afterwards, compare your guesses with the results. Both the surprises and the wrong guesses are useful.

## Run it

1. Start your project and note its port, for example 5000.
2. In ZAP, use `host.docker.internal` instead of `localhost`. With port 5000, the address is:

    ``` { .text .zap }
    http://host.docker.internal:5000
    ```

3. Set the scope as in [step 1](lab/scope.md), with this pattern:

    ``` { .text .zap }
    http://host.docker.internal:5000.*
    ```

4. Continue with steps 2 to 7 of the lab, using your own address.

??? question "ZAP cannot reach my project"

    Some frameworks only accept requests for `localhost`. Allow the name `host.docker.internal` in your development settings: `ALLOWED_HOSTS` in Django, or `server.allowedHosts` in Vite. On Linux, your project may also need to listen on `0.0.0.0` instead of `127.0.0.1`. Undo these changes afterwards.

## Test what ZAP will miss

- **Pages behind a login.** ZAP does not see them unless you set up authentication.
- **Who may see what.** ZAP cannot know that one student should not see another student's grades. This is [broken access control](glossary.md#broken-access-control){ .term }.
- **Rules of your business.** ZAP does not know that nobody should order minus three books.

You can test the second one by hand. Make two test users, A and B. Log in as A, open something private, and copy its address. Then log in as B and open that address. What should happen, and what does happen?

Found a problem? Look for its cause in your code, fix it, and [retest](lab/fix.md#test-it-again). Then search your project for the same pattern in other places.
