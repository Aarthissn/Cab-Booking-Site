# GoRoute Cabs — Cab Booking Website

A responsive cab-booking landing page inspired by the layout and customer journey of the supplied Southern Drop Taxi reference. Built with plain HTML, CSS and JavaScript; no build tools or paid hosting are required.

## Repository structure

- index.html — page structure and content
- assets/css/styles.css — responsive design and layout
- assets/js/site-config.js — editable business identity, contact details and sample rates
- assets/js/app.js — trip selector, fare estimate, route shortcuts, vehicle selection and WhatsApp enquiry

## Before publishing

Edit assets/js/site-config.js and replace the example settings with your real business information:

- brandName — your cab service name
- baseCity — your starting city
- phone — public business phone number
- whatsappNumber — country code and mobile digits only, such as 919876543210
- email — business email address
- ratesPerKm — your actual vehicle rates

The listed route distances and rates are sample values. Verify them before accepting customer enquiries. The website shows an indicative base fare only; it does not calculate tolls, parking, permits, taxes or operator-specific minimum charges.

## Booking behaviour and limitations

The booking form opens WhatsApp with the customer's trip details. It does not itself confirm a cab reservation. The operator must verify availability and final pricing. This starter website does not include a database, customer account system, online payment gateway, driver tracking or an admin dashboard.

## Enable GitHub Pages

1. Open https://github.com/Aarthissn/Cab-Booking-Site.
2. Choose Settings, then Pages.
3. Under Build and deployment, choose Deploy from a branch.
4. Select branch main and folder /(root), then click Save.
5. Wait for the deployment to finish. GitHub will show the published website address in the Pages section.

Expected address: https://aarthissn.github.io/Cab-Booking-Site/

## Update the website

Edit the relevant file in the repository and commit the changes. GitHub Pages will rebuild the static site from the main branch.
