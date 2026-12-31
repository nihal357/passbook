# Bachat Book

A personal expense, budget and savings tracker in rupees. It installs on your phone, works offline after the first load, and keeps your data on your device. There is no login or online database.

## Install

Open the app link (GitHub repository → **Settings** → **Pages**).

- **Android:** in Chrome, tap ⋮, then **Install app** or **Add to Home screen**.
- **iPhone:** in Safari, tap **Share**, then **Add to Home Screen**.

Install first, then enter your data. Always open the app from its icon.

## First-time setup

1. **Savings:** enter this month’s income and tap **Save income**. To change it later, tap **Change income**.
2. **Budget:** enter monthly limits and tap **Save budget**. Limits apply to every month.
3. **Settings** (sliders icon at the top): choose appearance, colour and, if you like, a PIN.

Use **‹ ›** at the top to change month.

## Expenses

- **Add:** tap **+**, enter the amount, pick a category and how you paid, then tap **Add expense**.
- **Edit or delete:** tap a payment to show the buttons.
- **View:** tap a date to open or close it.
- **Search:** type a name, note or amount. It searches all months.
- **Paid by:** choose UPI, cash, card or bank transfer. **Summary** shows the total for each.

## Import a PhonePe statement

1. In PhonePe, open **History** → **Download Statement** and save the PDF.
2. In Bachat Book, open **Expenses** → **Import PhonePe statement**.
3. Enter your PhonePe mobile number as the password.
4. Choose categories, untick anything that isn’t an expense (own-account transfers, SIPs) and tap **Add ticked**.

Payments already imported are skipped. Money received is ignored. Check the count and a few amounts against the PDF.

## Summary

Income, expenses, savings and investments for the month, a category chart (tap a category to see its payments), a month report and a six-month trend.

## Budget

The top card shows what’s left and, for the current month, about how much you can spend a day. Each category’s bar turns amber at 80% of its limit and red when over. A warning also appears under **Expenses**.

## Savings and goals

- **Saved = income − expenses.** Investments are part of savings, so don’t also add them as expenses.
- **Goals:** open **New goal**, set a target and tap **Add money** as you put money aside. Goals don’t change the monthly savings figure.

## Invest

Enter the amount, type and date, then tap **Add**. **Same as last month?** repeats an entry with one tap. **Remove** deletes an entry.

## Trips

Tap **Trips** (suitcase icon) at the top, then open a trip and tap **Add trip expense**. A trip has **Overview**, **Expenses** and, for groups, **Settle up** tabs. Create a trip with your budget, then add its expenses. Add friends’ names for a group trip: type who paid (a new name is added to the trip and shares that cost) and choose who shares each cost, then use **Settle up** and **Share summary**. The app asks before adding a new name. To remove a friend, first delete the expenses that include them, then tap **Remove**. Tap an expense to **Edit** or **Delete** it. **Edit trip** changes the name, dates, budget and category limits. **Download report** saves one trip as a CSV file. **Close trip** moves it to **Past trips**; **Reopen trip** brings it back.

Trip expenses are **not** counted in monthly Expenses, Budget, Savings or Summary. Untick trip payments when importing a PhonePe statement. Backups include trips; the CSV export doesn’t.

## Backup and restore

Your data exists only on your device. Clearing app or browser data, removing the app or losing the phone can erase it.

In **Settings**:

- **Share backup:** send it to your own email or drive, then check it arrived.
- **Export backup:** save it as a file.
- **Import backup:** restore it. This replaces everything in the app.
- **Export expenses as CSV:** open expenses in Excel or Google Sheets. It can’t restore the app.

Back up at least once a month. Backups are not password-protected and don’t include the PIN.

## Moving to another phone

Share a backup, install the app on the new phone, then import the backup.

## PIN lock

The app locks when opened, or after more than a minute away. There is no “forgot PIN” option: getting back in means clearing the app or site data, which erases your entries. The PIN does not encrypt your data.

## Updating the app

1. Export a backup.
2. Upload the changed files to the main page of the repository and commit.
3. Wait for a green tick under **Actions**.
4. Close the app and reopen it while online.

**Never upload backups, statements or screenshots with personal details to this repository. It is public.**

## Files

| File | Purpose |
|---|---|
| `index.html` | Main page |
| `styles.css` | Design |
| `app.js` | Main features |
| `features.js` | Extra features and design behaviour |
| `trips.js` | Trip budgets |
| `import.js` | PhonePe import |
| `pdf.min.mjs`, `pdf.worker.min.mjs` | PDF reader (PDF.js, by Mozilla) |
| `sw.js` | Offline use |
| `manifest.webmanifest` | Install settings |
| `icon-192.png`, `icon-512.png` | App icon |
