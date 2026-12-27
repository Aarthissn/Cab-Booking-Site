# RAJ HOLIDAY TRAVELS — Bangalore Cab Booking Website

A responsive HTML, CSS and JavaScript cab booking website with a two-step booking flow: enter trip details, then review vehicle fares and confirm the enquiry through WhatsApp.

## Website files

- \`index.html\` — site structure, booking form and fare review screen
- \`assets/css/styles.css\` — responsive design and dark-green fare summary screen
- \`assets/js/site-config.js\` — business name, contact details, base city and sample rates
- \`assets/js/app.js\` — trip tabs, fare estimates, review step, optional 5% GST and WhatsApp enquiry
- \`.nojekyll\` — static GitHub Pages support

## Booking flow

1. Enter pickup, destination, date/time and passenger details.
2. Click **CHECK FARE NOW** to open the fare summary screen.
3. Compare Sedan, SUV, Innova and Crysta estimates and choose a vehicle.
4. Choose whether the quote should request toll/state tax as inclusive and whether to add the optional 5% GST line.
5. Review inclusions/exclusions, accept the terms and refund policy, then choose **CONFIRM BOOKING** to prepare a WhatsApp request.
6. Use **BACK** to return to the form without losing the entered trip details.

## Trip types

- **One-way:** Outstation, Airport and Multi City modes.
- **Round trip:** start/end dates, pickup/drop times, optional stops and minimum distance per day.
- **Hourly:** date, pickup time and 5, 8, 10 or 12-hour rental package.

## Vehicle rates

One-way/outstation rates: Sedan ₹15/km, SUV ₹20/km, Innova ₹21/km, Crysta ₹24/km.

Round-trip rates: Sedan ₹13/km, SUV ₹18/km, Innova ₹19/km, Crysta ₹22/km.

Hourly rates: Sedan ₹300/hour, SUV ₹400/hour, Innova ₹450/hour, Crysta ₹600/hour.

The rate table changes automatically when the customer switches between One-way and Round Trip. The selected rate is also included in the fare summary and WhatsApp enquiry.

## Business configuration

Edit \`assets/js/site-config.js\`:

- \`brandName\`, \`baseCity\`, \`phone\`, \`whatsappNumber\`, \`email\`
- \`ratesPerKm\` — outstation and round-trip starter rates
- \`ratesPerHour\` — hourly package rates
- \`roundTripMinimumKmPerDay\` — minimum billed distance per day
- \`gstRate\` — optional GST line shown on the estimate

The current fare values and route distances are sample estimates. Verify your actual rates, route distances, minimum billing, taxes, toll policy, inclusions and cancellation terms before accepting customers. The toll/state-tax switch records the quote preference; it does not calculate toll amounts. The 5% GST option is a display/calculation setting and should only be used where it is applicable to your service and invoice.

## Important limitations

Confirm Booking opens WhatsApp with the trip and fare details. It does not charge a customer or confirm a reservation automatically. This static site has no booking database, payment gateway, driver tracking or admin dashboard. The policy text is a starter template and must be reviewed against your actual business terms.

## Publish with GitHub Pages

1. Open [repository settings](https://github.com/Aarthissn/Cab-Booking-Site/settings/pages).
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch \`main\` and folder \`/(root)\`.
4. Click **Save** and wait for the Pages deployment to complete.

Expected website URL: https://aarthissn.github.io/Cab-Booking-Site/
