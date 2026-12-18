# 7. Report and clean up

<div class="goal" markdown>
**You will learn** what belongs in an audit report, and why the tool's report is only an attachment.
</div>

## Two different reports

| ZAP's report | Your audit report |
| --- | --- |
| Everything the tool suspected | What you verified |
| Sorted by the tool's general rating | Rated for this system, with reasons |
| Explains each type of problem | Explains what it means for this owner |
| The same for every reader | Has a short summary for people who will not read the rest |

ZAP's report is still useful as an attachment, because it shows which tests you ran.

## Save the ZAP report

1. In ZAP, open **Report → Generate Report …**
2. Change **Report Name** to `zap-report.html`, untick **Display Report**, and leave the rest as it is. Click **Generate Report**.

    ![Generate Report window with the name zap-report.html and Display Report unticked](../img/report.jpg){ width="568" }

3. The report is inside the container, which you will delete soon. Copy it to your `zap-lab` folder:

    ``` { .text .cmd }
    docker compose cp zap:/home/zap/zap-report.html .
    ```

4. Copy the folder with its styles too:

    ``` { .text .cmd }
    docker compose cp zap:/home/zap/zap-report .
    ```

5. Open `zap-report.html` in your browser.

Find the SQL Injection entry and compare it with the finding that you wrote in step 5. What does yours say that ZAP's does not?

!!! warning "A report is sensitive"

    An audit report is a list of ways to attack a system. In real work, encrypt it, send it only to the people who need it, and agree when to delete it.

## Stop the lab

!!! warning "This deletes your ZAP results"

    Copy the report first. The next time you start the lab, the shop is vulnerable again.

``` { .text .cmd }
docker compose down
```

??? note "Free the disk space when you are finished"

    This removes both applications. You would have to download them again.

    ``` { .text .cmd }
    docker compose down --rmi all
    ```

## Look back

Try to answer these without opening the other pages:

1. Why is a scan report not an audit report?
2. Why does `apple''` prove more than `apple'` alone?
3. How can an alert be true and still not be worth reporting?
4. Why must a retest include the normal case?

If one is difficult, that page is worth reading again. If not, you are ready to [investigate alerts on your own](../investigate.md).
