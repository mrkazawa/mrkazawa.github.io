# Scan your own application

You can use the same steps on a web project of your own that runs on your laptop.

!!! warning "Use a test copy"

    Use made-up data, and make a backup. An active scan submits forms, so it can create junk records or delete data.

1. Start your project and note its port, for example 5000.
2. In ZAP, use `host.docker.internal` instead of `localhost`. With port 5000, the address is `http://host.docker.internal:5000`.
3. Set the scope as in [step 1](lab/scope.md), with this pattern:

    ```
    http://host.docker.internal:5000.*
    ```

4. Continue with steps 2 to 7 of the lab, using your own address.

??? question "ZAP cannot reach my project"

    Some frameworks only accept requests for `localhost`. Allow the name `host.docker.internal` in your development settings: `ALLOWED_HOSTS` in Django, or `server.allowedHosts` in Vite. On Linux, your project may also need to listen on `0.0.0.0` instead of `127.0.0.1`. Undo these changes afterwards.

## What ZAP will miss

- **Pages behind a login,** unless you set up authentication.
- **Mistakes in business logic.** For example, ZAP cannot know that one student should not see another student's grades.

You must test those by hand.
