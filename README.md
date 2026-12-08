# [Notice Garage](https://coolcode.ca/noticegarage/)

Build a small garage by make, model and year. Compare Canadian recall histories and open the original checks without entering a VIN.

<!-- coolcode:guide -->
Try two model years side by side. Save the list on this device only if useful. Confirm exact applicability and outstanding repairs with the manufacturer.
<!-- /coolcode:guide -->

Reads Transport Canada records from Recall Radar when you choose a make. The date on screen identifies its monthly file.

Searches request a make file from Recall Radar. Optional local saving keeps only your vehicle descriptions on this browser. No VIN is needed.

## Expand or customize

Edit the controls and examples in web/index.html and the matching rules in web/model.mjs. Run `node --test tests/*.test.mjs`, `python -m unittest discover -s tests` and `python scripts/build.py`. The browser reads the same dated make files as Recall Radar. No second collector is needed. Run `python tests/browser_smoke.py` with Playwright and Chromium installed. Push to main to publish through Pages. The Pages workflow can also be run manually.

The [Transport Canada source](https://open.canada.ca/data/en/dataset/1ec92326-47ef-4110-b7ca-959fab03f96d) is adapted under the Open Government Licence – Canada by Recall Radar. The public app reads its /recallradar/vehicle-history/data/index.json and the selected make files. Preserve that path when previewing across projects. Comparison deduplicates recall numbers within a vehicle and counts shared numbers across vehicles. An unavailable make file is never a zero. The optional garage is saved under coolcode:noticegarage:vehicles. Uncheck the box to remove it.
