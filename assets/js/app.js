(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const form = $("#bookingForm");
  const pickup = $("#pickup");
  const drop = $("#drop");
  const distance = $("#distanceKm");
  const fareAmount = $("#fareAmount");
  const fareNote = $("#fareNote");
  const status = $("#formStatus");
  const stopsList = $("#stopsList");
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  const rates = {
    Sedan: Number(config.ratesPerKm?.sedan ?? 15),
    SUV: Number(config.ratesPerKm?.suv ?? 20),
    Innova: Number(config.ratesPerKm?.innova ?? 21),
    Crysta: Number(config.ratesPerKm?.crysta ?? 24)
  };

  const routeKm = {
    chennai: 200, pondicherry: 110, puducherry: 110, vellore: 85,
    bangalore: 210, bengaluru: 210, madurai: 320, coimbatore: 310,
    trichy: 180, tiruchirappalli: 180, salem: 150, tirupati: 195,
    cuddalore: 105, villupuram: 91
  };

  const brand = config.brandName || "GoRoute Cabs";
  $$("[data-brand-name]").forEach((el) => { el.textContent = brand; });
  $$("[data-base-city]").forEach((el) => { el.textContent = config.baseCity || "Tiruvannamalai"; });
  document.title = brand + " | One-way Drop Taxi & Outstation Rides";
  $("#currentYear").textContent = new Date().getFullYear();

  const phoneLink = $("#footerPhone");
  const emailLink = $("#footerEmail");
  const contactPlaceholder = $("#contactPlaceholder");
  if (config.phone) {
    phoneLink.hidden = false;
    phoneLink.href = "tel:" + String(config.phone).replace(/[^\d+]/g, "");
    phoneLink.textContent = "☎ " + config.phone;
  }
  if (config.email) {
    emailLink.hidden = false;
    emailLink.href = "mailto:" + config.email;
    emailLink.textContent = "✉ " + config.email;
  }
  if (config.phone || config.email) contactPlaceholder.hidden = true;

  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("#travelDate").min = localDate;
  $("#travelDate").value = localDate;

  const vehicleKey = (name) => name.toLowerCase();
  $$("[data-rate]").forEach((el) => {
    const key = el.dataset.rate;
    const amount = Number(config.ratesPerKm?.[key] ?? ({ sedan: 15, suv: 20, innova: 21, crysta: 24 }[key]));
    el.textContent = money.format(amount) + "/km";
  });

  function selectedVehicle() {
    const checked = $('input[name="vehicle"]:checked');
    return checked ? checked.value : "Sedan";
  }

  function updateFare() {
    const trip = $("#tripType").value;
    const km = Number(distance.value);
    const vehicle = selectedVehicle();
    if (trip === "hourly") {
      fareAmount.textContent = "Custom quote";
      fareNote.textContent = "Hourly rentals are quoted by the operator.";
      return;
    }
    if (!Number.isFinite(km) || km <= 0) {
      fareAmount.textContent = "Add route details";
      fareNote.textContent = "Enter a destination and distance to calculate.";
      return;
    }
    const multiplier = trip === "round-trip" ? 2 : 1;
    const total = km * rates[vehicle] * multiplier;
    fareAmount.textContent = money.format(total);
    fareNote.textContent = km + " km × " + money.format(rates[vehicle]) + "/km" + (multiplier === 2 ? " × return journey" : "");
  }

  function fillKnownDistance() {
    const city = drop.value.trim().toLowerCase();
    const known = routeKm[city];
    if (known) {
      distance.value = known;
      $("#distanceNote").textContent = "Approximate sample distance filled for this route. Verify the actual road distance.";
    } else if (!distance.value) {
      $("#distanceNote").textContent = "Enter the approximate road distance to calculate an indicative fare.";
    }
    updateFare();
  }

  function setTrip(type) {
    $("#tripType").value = type;
    $$(".trip-tab").forEach((button) => button.classList.toggle("active", button.dataset.trip === type));
    updateFare();
  }

  $$(".trip-tab").forEach((button) => button.addEventListener("click", () => setTrip(button.dataset.trip)));
  $$("[data-set-trip]").forEach((link) => link.addEventListener("click", () => setTrip(link.dataset.setTrip)));
  drop.addEventListener("change", fillKnownDistance);
  distance.addEventListener("input", updateFare);
  $$('input[name="vehicle"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      $$(".vehicle-option").forEach((card) => card.classList.toggle("selected", card.contains(radio) && radio.checked));
      updateFare();
    });
  });

  let stopCount = 0;
  $("#addStop").addEventListener("click", () => {
    if (stopCount >= 10) {
      status.textContent = "You can add a maximum of 10 intermediate stops.";
      return;
    }
    stopCount += 1;
    const row = document.createElement("div");
    row.className = "stop-row";
    const input = document.createElement("input");
    input.type = "text";
    input.name = "stop";
    input.placeholder = "Intermediate stop " + stopCount;
    input.setAttribute("aria-label", input.placeholder);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-stop";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove stop");
    remove.addEventListener("click", () => { row.remove(); stopCount -= 1; });
    row.append(input, remove);
    stopsList.append(row);
    input.focus();
  });

  $$(".route-card").forEach((button) => {
    button.addEventListener("click", () => {
      pickup.value = config.baseCity || "Tiruvannamalai";
      drop.value = button.dataset.route;
      distance.value = button.dataset.distance;
      updateFare();
      $("#booking").scrollIntoView({ behavior: "smooth" });
    });
  });

  $$("[data-choose-vehicle]").forEach((button) => {
    button.addEventListener("click", () => {
      const radio = $('input[name="vehicle"][value="' + button.dataset.chooseVehicle + '"]');
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event("change", { bubbles: true }));
      }
      $("#booking").scrollIntoView({ behavior: "smooth" });
    });
  });

  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  $$("#navLinks a").forEach((link) => link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "";
    if (!form.reportValidity()) return;

    const whatsapp = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (!whatsapp) {
      status.textContent = "Please add your WhatsApp number in assets/js/site-config.js before using booking enquiries.";
      return;
    }

    const stops = $$('input[name="stop"]', stopsList).map((input) => input.value.trim()).filter(Boolean);
    const tripNames = { "one-way": "One way", "round-trip": "Round trip", airport: "Airport transfer", hourly: "Hourly rental" };
    const vehicle = selectedVehicle();
    const trip = $("#tripType").value;
    const lines = [
      "CAB BOOKING ENQUIRY — " + brand,
      "Trip type: " + (tripNames[trip] || trip),
      "Pickup: " + pickup.value.trim(),
      "Destination: " + drop.value.trim(),
      "Stops: " + (stops.length ? stops.join(" → ") : "None"),
      "Date: " + $("#travelDate").value,
      "Pickup time: " + $("#travelTime").value,
      "Distance: " + (distance.value ? distance.value + " km (estimate)" : "Not specified"),
      "Vehicle: " + vehicle,
      "Passengers: " + $("#passengers").value,
      "Customer name: " + $("#customerName").value.trim(),
      "Customer mobile: " + $("#customerPhone").value.trim(),
      "Email: " + ($("#customerEmail").value.trim() || "Not provided"),
      "Indicative base fare: " + (fareAmount.textContent || "To be quoted"),
      "",
      "Please confirm vehicle availability and final fare. This is a booking enquiry, not a confirmed reservation."
    ];
    const url = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) status.textContent = "Your browser blocked the WhatsApp tab. Please allow pop-ups and submit again.";
  });

  updateFare();
})();