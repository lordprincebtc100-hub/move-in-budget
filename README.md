# Move-In Budget

[Open calculator](https://move-in-budget.humaneadage4096.chatgpt.site)

**Scenario** · Savings fall by 10% (rounded down to cents). The comparison keeps all other inputs fixed. Save plan downloads the current inputs and labels as unencrypted JSON. Open saved plan validates the file and recalculates results. Pinned comparisons are temporary.

Work out how much cash you need before moving into a rental and see whether your savings cover it.

List rent, deposits, transport and other upfront payments in one currency. Mark the refundable part of each payment. The calculator includes it in the cash you need today and shows how much you might get back later.

## Deposit timing

A fully refundable deposit of 700 still requires 700 upfront. With 500 saved, the immediate shortfall remains 200.

[Calculation](site/engine.js) · [Regression test](tests/engine.test.js) · [Portfolio](https://github.com/lordprincebtc100-hub/data-analysis-portfolio)

## What you can do

Show the funding gap and separate refundable amounts without counting them twice. Optionally enter due days for each payment and one expected receipt to model the first and largest funding gap, using conservative same-day ordering. Users can add, remove and edit rows, calculate, clear, load a worked example and print the result.

**Outside v1** — Loan recommendations, legal interpretation, rent collection and deposit recovery. No account, cloud sync or third-party integration.

## Acceptance example

Open the app and select **Try example**. These are fictional inputs for checking the calculation. The three payments total 1,680.00. You need another 180.00 even though 700.00 could come back later.

The example passes when the headline reads **180.00**, all rows appear in the breakdown and editing any input hides the previous result. No adoption or impact figures have been assumed.

### Compare two options

Select **Pin for comparison** after calculating. Edit an amount or time, then calculate again. The pinned copy includes the original inputs and results. Print both together or remove the pinned copy. Clear and Try example replace both plans after confirmation. Reloading may discard the session. Check your print preview for clipped fields before sharing.

## Architecture and actual data model

```mermaid
flowchart LR
    User --> Form
    Form --> Validation
    Validation --> Engine
    Engine --> Report
    Report --> Print[Browser print dialog]
    Validation --> Errors[Correct invalid fields]
```

The HTTPS host serves static files only. The DOM holds one editable plan plus an optional read-only comparison with the fields below and 1–50 rows. Each row has an optional 45-character label and the numeric fields listed below. Position determines display order. These are the implemented local form fields. There are no database tables, persistent collections or external schemas.

| Plan field | Input |
|---|---|
| Available savings | 0 to 100000000, up to 2 decimal places |

| Row field | Input |
|---|---|
| Amount due | 0 to 100000000, up to 2 decimal places |
| Refundable part | 0 to 100000000, up to 2 decimal places |

`site/engine.js` parses decimal text to scaled integers, validates ranges and calculates the report. `site/app.js` reads the form and renders text safely. A recalculation visits each row a bounded number of times. Runtime and report space grow linearly with the row count.

**Trust boundary** — No login or backend. Anyone with access to the tab can read the plan. No app storage, analytics or submission endpoints. The host may log page requests. Browser history restoration and print files are outside the app’s control. Use a private device, avoid identifiers and protect printouts.

## Failure handling

Refundable amounts cannot exceed their payment. Enter zero when none is refundable. Future refunds are uncertain. Missing fields, negatives, unsupported precision and out-of-range inputs block calculation. Use a decimal point without grouping separators. Row labels may repeat and each entry counts separately. Removing the last row leaves a blank row. Replacing an edited plan asks for confirmation.

No runtime API calls means no API quota or retry loop. If a static asset fails, restore connectivity and reload before entering data. For host HTTP 429 responses, respect Retry-After and avoid repeated refreshes. A failed print can be retried while the plan is open. Unsaved work can be lost on navigation.

## Phased build and verification

| Phase | Acceptance check |
|---|---|
| Setup | Serve site locally. The form opens on a phone and desktop without credentials. |
| Vertical slice | Run the worked example above, check every row and print preview. |
| Edge cases | Run npm test, clear a required field and check for an error. Cancel a reset and verify the entries remain. |
| Deployment | Publish only site over HTTPS. Repeat the example from the public URL, check the console and confirm the report prints. Roll back by redeploying the previous known good site folder. |

## Run and deploy

Use Node 22+ for tests and Python 3 for local hosting. There are no runtime dependencies.

```sh
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8080. For GitHub Pages select GitHub Actions under Settings → Pages, then run **Test and publish** manually from main. Pushes run tests only.

## Release and privacy

Review each amount against the lease. Refunds are conditional. See the [deployment, data handling and recovery checklist](RELEASE.md).

## Funding-timeline acceptance check

Start with 500.00 saved and one 700.00 fully refundable deposit. Calculate the
existing upfront cost, then set its due day to 0, and add 300.00 expected income
on day 1. The timeline should report a day-0 gap of 200.00 and closing
cash of 100.00 after the receipt. Refundable amounts remain outgoing in
full; no future return is assumed. Even when income arrives on the same day,
the plan conservatively assumes payments first. Dates are expressed as whole
days from today (0–365), not promised bank settlement times. The optional
timeline's input controls are not stored in downloaded plans; re-enter them
after opening, and use the printed results to retain the assumptions.
The example is fictional. This is not a loan recommendation or financial advice.
