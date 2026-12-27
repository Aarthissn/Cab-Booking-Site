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

  const perKm = {
    Sedan: Number(config.ratesPerKm?.sedan ?? 15),
    SUV: Number(config.ratesPerKm?.suv ?? 20),
    Innova: Number(config.ratesPerKm?.innova ?? 21),
    Crysta: Number(config.ratesPerKm?.crysta ?? 24)
  };
  const perHour = {
    Sedan: Number(config.ratesPerHour?.sedan ?? 300),
    SUV: Number(config.ratesPerHour?.suv ?? 400),
    Innova: Number(config.ratesPerHour?.innova ?? 450),
    Crysta: Number(config.ratesPerHour?.crysta ?? 600)
  };
  const routes = {
    chennai: 350, "chennai, tamil nadu": 350,
    mysore: 145, mysuru: 145, "mysore, karnataka": 145,
    coimbatore: 360, "coimbatore, tamil nadu": 360,
    hyderabad: 570, "hyderabad, telangana": 570,
    kochi: 550, tirupati: 250, salem: 200, madurai: 435,
    "pondicherry": 310, "puducherry": 310
  };
  const vehicleNames = ["Sedan", "SUV", "Innova", "Crysta"];
  const minimumKmPerDay = Number(config.roundTripMinimumKmPerDay || 250);
  let trip = "one-way";
  let oneWayMode = "outstation";
  let rentalHours = 5;
  let taxMode = "included";
  let stopCount = 0;

  const brand = config.brandName || "GoRoute Cabs";
  $$("[data-brand-name]").forEach((el) => { el.textContent = brand; });
  $$("[data-base-city]").forEach((el) => { el.textContent = config.baseCity || "Bangalore"; });
  document.title = brand + " | Bangalore Cab Booking, Outstation & Hourly Rides";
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

  function dateLocal(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  $("#travelDate").min = dateLocal();
  $("#travelDate").value = dateLocal();
  $("#roundStartDate").min = dateLocal();
  $("#roundStartDate").value = dateLocal();
  $("#roundEndDate").min = dateLocal();
  $("#roundEndDate").value = dateLocal();
  $("#hourlyDate").min = dateLocal();
  $("#hourlyDate").value = dateLocal();

  function selectedVehicle() {
    const checked = $('input[name="vehicle"]:checked');
    return checked ? checked.value : "Sedan";
  }
  function tripLabel() {
    if (trip === "round-trip") return "Round trip";
    if (trip === "hourly") return "Hourly rental";
    return oneWayMode === "airport" ? "One-way airport transfer" :
      oneWayMode === "multi-city" ? "One-way multi-city" : "One-way outstation";
  }
  function roundTripDays() {
    const start = $("#roundStartDate").value;
    const end = $("#roundEndDate").value;
    if (!start || !end) return 1;
    const startDate = new Date(start + "T00:00:00");
    const endDate = new Date(end + "T00:00:00");
    const diff = Math.round((endDate - startDate) / 86400000);
    return Math.max(1, diff + 1);
  }
  function updateRoundTripInfo() {
    const days = roundTripDays();
    const minKm = days * minimumKmPerDay;
    $("#roundTripInfo").innerHTML = "🗓️ <strong>" + days + (days === 1 ? " Day" : " Days") +
      " Round Trip</strong> <span>• Minimum " + minKm + " KM Included (" + days + " × " +
      minimumKmPerDay + " KM/day)</span>";
    $("#roundEndDate").min = $("#roundStartDate").value || dateLocal();
    if ($("#roundEndDate").value && $("#roundEndDate").value < $("#roundStartDate").value) {
      $("#roundEndDate").value = $("#roundStartDate").value;
    }
  }
  function updateVehiclePrices() {
    const hourly = trip === "hourly";
    $("[data-rate]").forEach((el) => {
      const key = el.dataset.rate;
      const vehicle = { sedan: "Sedan", suv: "SUV", innova: "Innova", crysta: "Crysta" }[key];
      if (vehicle) el.textContent = money.format(perKm[vehicle]) + "/KM";
    });
    $("[data-vehicle-price]").forEach((el) => {
      const name = el.dataset.vehiclePrice;
      el.textContent = hourly ? money.format(perHour[name]) + "/HR" : money.format(perKm[name]) + "/KM";
    });
    $("#vehicleRateHint").textContent = hourly ? "Hourly rental rates" : "Outstation rates";
    $("#distanceDetails").hidden = hourly;
    $("#fareCaption").textContent = hourly ? "ESTIMATED RENTAL FARE" : "ESTIMATED BASE FARE";
  }
  function updateFare() {
    updateRoundTripInfo();
    updateVehiclePrices();
    const vehicle = selectedVehicle();
    let total = null;
    let note = "";
    if (trip === "hourly") {
      total = perHour[vehicle] * rentalHours;
      note = rentalHours + " hours × " + money.format(perHour[vehicle]) + "/hour · " + vehicle;
    } else if (trip === "round-trip") {
      const days = roundTripDays();
      const minimum = days * minimumKmPerDay;
      const routeDistance = Number(distance.value);
      const roundDistance = routeDistance > 0 ? routeDistance * 2 : 0;
      const billableKm = Math.max(minimum, roundDistance);
      total = billableKm * perKm[vehicle];
      note = billableKm + " billable km × " + money.format(perKm[vehicle]) + "/km · " +
        (roundDistance > minimum ? "route distance estimate" : minimumKmPerDay + " km/day minimum");
    } else if (Number(distance.value) > 0) {
      total = Number(distance.value) * perKm[vehicle];
      note = distance.value + " km × " + money.format(perKm[vehicle]) + "/km";
    }

    if (total === null || !Number.isFinite(total)) {
      fareAmount.textContent = "Check fare now";
      fareNote.textContent = trip === "hourly" ? "Select your vehicle and rental duration." : "Enter distance or choose a popular route.";
    } else {
      fareAmount.textContent = money.format(total);
      fareNote.textContent = note;
    }
    const taxLabel = taxMode === "included" ? "Tolls & taxes preference: included" : "Tolls & taxes preference: excluded";
    $("#fareDisclaimer").textContent = "Indicative estimate only. " + taxLabel + ". Final tolls, taxes and trip fare are confirmed by the operator.";
  }

  function setTrip(type) {
    trip = type;
    $("#tripType").value = type;
    $$(".trip-tabs-primary .trip-tab").forEach((button) => {
      const active = button.dataset.trip === type;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("#oneWaySubtypes").hidden = type !== "one-way";
    $("#oneWayDateFields").hidden = type !== "one-way";
    $("#roundTripFields").hidden = type !== "round-trip";
    $("#hourlyFields").hidden = type !== "hourly";
    $("#stopsArea").hidden = !(type === "round-trip" || (type === "one-way" && oneWayMode === "multi-city"));
    $("#roundStartDate").required = type === "round-trip";
    $("#roundEndDate").required = type === "round-trip";
    $("#roundPickupTime").required = type === "round-trip";
    $("#roundDropTime").required = type === "round-trip";
    $("#travelDate").required = type === "one-way";
    $("#travelTime").required = type === "one-way";
    $("#hourlyDate").required = type === "hourly";
    $("#hourlyTime").required = type === "hourly";
    drop.required = type !== "hourly";
    $("#destinationLabel").innerHTML = type === "round-trip" ? "DESTINATION <b>*</b>" :
      (type === "hourly" ? "DROP LOCATION" :
      (oneWayMode === "airport" ? "AIRPORT / DROP LOCATION <b>*</b>" :
      oneWayMode === "multi-city" ? "FINAL DESTINATION <b>*</b>" : "DROP LOCATION <b>*</b>"));
    $("#distanceLabel").textContent = type === "round-trip" ? "APPROX. ONE-WAY DISTANCE (KM)" : "APPROX. DISTANCE (KM)";
    updateFare();
  }

  function setOneWayMode(mode) {
    oneWayMode = mode;
    $("#oneWayMode").value = mode;
    $$(".sub-tab").forEach((button) => {
      const active = button.dataset.onewayMode === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("#stopsArea").hidden = !(trip === "round-trip" || mode === "multi-city");
    if (mode === "airport") {
      $("#destinationLabel").innerHTML = "AIRPORT / DROP LOCATION <b>*</b>";
      drop.placeholder = "Enter airport or city";
    } else if (mode === "multi-city") {
      $("#destinationLabel").innerHTML = "FINAL DESTINATION <b>*</b>";
      drop.placeholder = "Enter final destination";
    } else {
      $("#destinationLabel").innerHTML = "DROP LOCATION <b>*</b>";
      drop.placeholder = "Enter drop location";
    }
    updateFare();
  }

  $$(".trip-tabs-primary .trip-tab").forEach((button) => button.addEventListener("click", () => setTrip(button.dataset.trip)));
  $$(".sub-tab").forEach((button) => button.addEventListener("click", () => setOneWayMode(button.dataset.onewayMode)));
  $$("[data-set-trip]").forEach((link) => link.addEventListener("click", () => {
    const type = link.dataset.setTrip;
    if (type === "airport") { setTrip("one-way"); setOneWayMode("airport"); }
    else if (type === "one-way") { setTrip("one-way"); setOneWayMode("outstation"); }
    else setTrip(type);
  }));

  function findRouteDistance(destination) {
    const value = destination.trim().toLowerCase();
    if (routes[value]) return routes[value];
    const city = value.split(",")[0].trim();
    return routes[city] || null;
  }
  function fillRouteDistance() {
    if (trip === "hourly") return;
    const known = findRouteDistance(drop.value);
    if (known) {
      distance.value = known;
      $("#distanceNote").textContent = "Approximate Bangalore route distance filled in. Verify the road distance for your pickup and drop points.";
    } else if (!distance.value) {
      $("#distanceNote").textContent = "Enter the approximate road distance to calculate an indicative fare.";
    }
    updateFare();
  }
  drop.addEventListener("change", fillRouteDistance);
  drop.addEventListener("blur", fillRouteDistance);
  distance.addEventListener("input", updateFare);
  $("#roundStartDate").addEventListener("change", updateRoundTripInfo);
  $("#roundEndDate").addEventListener("change", updateRoundTripInfo);

  $("#swapLocations").addEventListener("click", () => {
    const currentPickup = pickup.value;
    pickup.value = drop.value;
    drop.value = currentPickup;
    fillRouteDistance();
  });

  $("#addStop").addEventListener("click", () => {
    if (stopCount >= 10) {
      status.textContent = "You can add a maximum of 10 stops.";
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

  $$(".duration-option").forEach((button) => {
    button.addEventListener("click", () => {
      rentalHours = Number(button.dataset.duration);
      $$(".duration-option").forEach((option) => {
        const active = option === button;
        option.classList.toggle("active", active);
        option.setAttribute("aria-pressed", String(active));
      });
      updateFare();
    });
  });

  $$(".tax-option").forEach((button) => {
    button.addEventListener("click", () => {
      taxMode = button.dataset.tax;
      $("#taxMode").value = taxMode;
      $$(".tax-option").forEach((option) => {
        const active = option === button;
        option.classList.toggle("active", active);
        option.setAttribute("aria-pressed", String(active));
      });
      updateFare();
    });
  });

  $$('input[name="vehicle"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      $$(".vehicle-option").forEach((card) => card.classList.toggle("selected", card.contains(radio) && radio.checked));
      updateFare();
    });
  });

  $$(".route-card").forEach((button) => {
    button.addEventListener("click", () => {
      setTrip("one-way");
      setOneWayMode("outstation");
      pickup.value = config.baseCity || "Bangalore";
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

  function currentTripDetails() {
    const stops = $$('input[name="stop"]', stopsList).map((input) => input.value.trim()).filter(Boolean);
    let date = $("#travelDate").value;
    let pickupTime = $("#travelTime").value;
    let extra = [];
    if (trip === "round-trip") {
      date = $("#roundStartDate").value;
      pickupTime = $("#roundPickupTime").value;
      extra = ["End date: " + $("#roundEndDate").value, "Drop time: " + $("#roundDropTime").value,
        "Duration: " + roundTripDays() + " day(s)", "Minimum included distance: " + (roundTripDays() * minimumKmPerDay) + " km/day"];
    } else if (trip === "hourly") {
      date = $("#hourlyDate").value;
      pickupTime = $("#hourlyTime").value;
      extra = ["Rental duration: " + rentalHours + " hours"];
    }
    return { stops, date, pickupTime, extra };
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "";
    if (!form.reportValidity()) return;

    let whatsapp = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (whatsapp.length === 10) whatsapp = "91" + whatsapp;
    if (!whatsapp) {
      status.textContent = "Please add your WhatsApp number in assets/js/site-config.js before using booking enquiries.";
      return;
    }

    const details = currentTripDetails();
    const lines = [
      "CAB BOOKING ENQUIRY — " + brand,
      "Trip type: " + tripLabel(),
      "Pickup: " + pickup.value.trim(),
      "Destination: " + (drop.value.trim() || "Local hourly rental"),
      "Stops: " + (details.stops.length ? details.stops.join(" → ") : "None"),
      "Date: " + details.date,
      "Pickup time: " + details.pickupTime,
      ...details.extra,
      "Distance: " + (trip === "hourly" ? "Hourly package" : (distance.value ? distance.value + " km one-way (estimate)" : "Not specified")),
      "Vehicle: " + selectedVehicle(),
      "Rate: " + (trip === "hourly" ? money.format(perHour[selectedVehicle()]) + "/hour" : money.format(perKm[selectedVehicle()]) + "/km"),
      "Passengers: " + $("#passengers").value,
      "Tolls & taxes preference: " + (taxMode === "included" ? "Included in quote" : "Excluded from quote"),
      "Customer name: " + $("#customerName").value.trim(),
      "Customer mobile: " + $("#customerPhone").value.trim(),
      "Email: " + ($("#customerEmail").value.trim() || "Not provided"),
      "Estimated amount: " + fareAmount.textContent,
      "",
      "Please confirm vehicle availability and final fare. This is a booking enquiry, not a confirmed reservation."
    ];
    const url = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) status.textContent = "Your browser blocked the WhatsApp tab. Please allow pop-ups and submit again.";
  });

  // Initialise Bangalore as the default pickup and the Outstation one-way view.
  pickup.value = config.baseCity ? config.baseCity + (config.baseCity.toLowerCase().includes("bangalore") ? " (Bengaluru), Karnataka" : "") : "Bangalore (Bengaluru), Karnataka";
  setOneWayMode("outstation");
  setTrip("one-way");
  updateFare();
})();