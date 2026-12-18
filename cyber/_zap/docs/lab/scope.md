# 1. Set the scope

An auditor agrees the scope before touching anything. In ZAP you write it down as a pattern, and Protected Mode enforces it.

## Add the shop to the scope

1. In the tree on the left, double-click **Default Context**. The **Session Properties** window opens.
2. On its left side, click **1: Include in Context**.
3. Click **Add…**, type this pattern, and click **Add**. The `.*` at the end means "and everything below it".

    ```
    http://juice-shop:3000.*
    ```

    ![Session Properties window with the pattern in the list](../img/scope.jpg){ width="610" }

4. Click **OK**.
5. At the top left, change **Standard Mode** to **Protected Mode**. ZAP now refuses to attack anything outside your scope.

## Check that the protection works

1. Open **Tools → AJAX Spider…**
2. In **Starting Point**, type an address that is not in your scope. This one is your own laptop:

    ```
    http://host.docker.internal:3000
    ```

3. Click **Start Scan**.

!!! success "You should see"

    "The starting point is not allowed in 'Protected' mode." Click **OK**, then **Cancel**.

![ZAP refuses to start because the starting point is not allowed in Protected mode](../img/refused.jpg){ width="662" }
