# 7. Report and clean up

## Save the ZAP report

1. In ZAP, open **Report → Generate Report …**
2. Change **Report Name** to `zap-report.html`, untick **Display Report**, and leave the rest as it is. Click **Generate Report**.

    ![Generate Report window with the name zap-report.html and Display Report unticked](../img/report.jpg){ width="568" }

3. The report is inside the container. Copy it to your `zap-lab` folder:

    ```
    docker compose cp zap:/home/zap/zap-report.html .
    ```

4. Copy the folder with its styles too:

    ```
    docker compose cp zap:/home/zap/zap-report .
    ```

5. Open `zap-report.html` in your browser.

The ZAP report is an attachment, not your audit report. It lists everything the tool suspected. Your audit report contains what you verified.

## Stop the lab

!!! warning "This deletes your ZAP results"

    Copy the report first. Next time you start the lab, the shop is vulnerable again.

```
docker compose down
```

??? note "Free the disk space after the course"

    This removes both applications. You would have to download them again.

    ```
    docker compose down --rmi all
    ```

Next: [scan your own application](../own-app.md), or go to the [assignment](../assignment.md).
