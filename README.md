# RAJ HOLIDAY TRAVELS — Bangalore Cab Booking Website

A responsive cab-booking website using plain HTML, CSS and JavaScript. The booking experience has Bangalore as the default pickup city and the booking tabs change the form based on the trip type.

## Website files

- `index.html` — site structure and booking form
- `assets/css/styles.css` — responsive design
- `assets/js/site-config.js` — business name, contact details, base city and sample rates
- `assets/js/app.js` — trip tabs, conditional fields, fare estimates and WhatsApp enquiry
- `.nojekyll` — static GitHub Pages support

## Booking form behaviour

### One-way
- One-way subtypes: Outstation, Airport and Multi City.
- Default pickup: Bangalore.
- Start date and pickup time.
- Approximate distance and per-kilometre vehicle fare.
- Multi City supports intermediate stops.

### Round trip
- Pickup and destination, optional stops, start date, end date, pickup time and drop time.
- Minimum included distance defaults to 250 km per day.
- Indicative fare uses the greater of the entered round-trip distance or the minimum included kilometres.

### Hourly
- Pickup location, date, pickup time and a duration of 5, 8, 10 or 12 hours.
- Sample hourly rates: Sedan ₹300/hour, SUV ₹400/hour, Innova ₹450/hour and Crysta ₹600/hour.

### Tolls and taxes
The Incl./Excl. toggle records the customer's preference in the WhatsApp enquiry. It does not apply a tax or toll calculation. Confirm the actual inclusions and final quote with the operator.

## Update the business configuration

Edit `assets/js/site-config.js` before publishing:

- `brandName` — displayed business name
- `baseCity` — default pickup city (currently Bangalore)
- `phone` — public contact number
- `whatsappNumber` — digits only, including country code (India example: `919876543210`)
- `email` — public business email
- `ratesPerKm` — actual per-kilometre rates for outstation and round trips
- `ratesPerHour` — actual hourly rental rates
- `roundTripMinimumKmPerDay` — your round-trip minimum included kilometres per day

The Bangalore route distances and all starter rates are indicative sample values. Verify distances, rate card, minimum billing, and toll/tax treatment before accepting bookings.

## Booking and payment limitations

Submitting the form opens WhatsApp with the booking details. This is an enquiry only; it does not confirm a reservation. There is no booking database, customer login, online payment, driver tracking or admin dashboard in this static starter website.

## Publish with GitHub Pages

1. Open [repository settings](https://github.com/Aarthissn/Cab-Booking-Site/settings/pages).
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/(root)`.
4. Click **Save** and wait for the Pages deployment to complete.

Expected website URL: https://aarthissn.github.io/Cab-Booking-Site/

GitHub Pages automatically rebuilds the site after commits to the configured branch.
