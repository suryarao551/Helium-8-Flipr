let map;
let hub = null;
let deliveries = [];
let hubMarker = null;
let deliveryMarkers = [];
window.priorityCities = [];

let directionsService;

let normalRenderer, priorityRenderer;

let cities = [];

// ===================== START =====================
(async function start() {
  await window.MAPS_LOADER.load();
  await loadCities();
  initMap();
  bindUI();
})();

// ===================== LOAD CITIES =====================
async function loadCities() {
  const res = await fetch(`${APP_CONFIG.BACKEND_URL}/api/ai/cities`);
  cities = await res.json();
  populateSelect("hubSelect");
  populateSelect("deliverySelect");
}

function populateSelect(id) {
  const sel = document.getElementById(id);
  sel.innerHTML = `<option value="">Select city</option>`;
  cities.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = c.name;
    sel.appendChild(opt);
  });
}

// ===================== MAP INIT =====================
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: APP_CONFIG.DEFAULT_CENTER,
    zoom: APP_CONFIG.DEFAULT_ZOOM,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true
  });

  // ✅ ADD GOOGLE TRAFFIC
  const trafficLayer = new google.maps.TrafficLayer();
  trafficLayer.setMap(map);

  directionsService = new google.maps.DirectionsService();

  normalRenderer = new google.maps.DirectionsRenderer({
    map,
    suppressMarkers: true,
    preserveViewport: true,
    polylineOptions: {
      strokeColor: "#000000",
      strokeOpacity: 0.7,
      strokeWeight: 4
    }
  });

  priorityRenderer = new google.maps.DirectionsRenderer({
    map,
    suppressMarkers: true,
    preserveViewport: true,
    polylineOptions: {
      strokeColor: "#2563eb",
      strokeOpacity: 0.95,
      strokeWeight: 6
    }
  });
}

// ===================== UI =====================
function bindUI() {
  document.getElementById("setHubBtn").onclick = () => {
    const name = hubSelect.value;
    if (!name) return alert("Select hub");
    hub = cities.find(c => c.name === name);
    placeHub();
  };

  document.getElementById("addDeliveryBtn").onclick = () => {
    const name = deliverySelect.value;
    if (!name) return;

    const city = cities.find(c => c.name === name);
    if (!city) return;
    if (deliveries.some(d => d.name === city.name)) return;

    deliveries.push(city);
    renderDeliveries();
  };

  document.getElementById("addPriorityBtn").onclick = () => {
    const dropdown = document.getElementById("priorityDropdown");
    const cityName = dropdown.value;
    if (!cityName) return;
    if (window.priorityCities.includes(cityName)) return;

    window.priorityCities.push(cityName);
    renderPriorityList();
    updatePriorityDropdown();
  };

  document.getElementById("runBtn").onclick = runOptimization;
  document.getElementById("resetBtn").onclick = resetAll;
}

// ===================== MAP HELPERS =====================
function placeHub() {
  if (hubMarker) hubMarker.setMap(null);
  hubMarker = new google.maps.Marker({
    map,
    position: hub,
    label: "H"
  });
  map.panTo(hub);
}

function renderDeliveries() {
  const box = document.getElementById("deliveryList");
  box.innerHTML = "";
  deliveries.forEach(d => {
    const div = document.createElement("div");
    div.className = "item";
    div.textContent = d.name;
    box.appendChild(div);
  });
  updatePriorityDropdown();
}

// ===================== CORE FIX =====================
function focusMapOnRoute(route) {
  if (!route || route.length === 0) return;

  const bounds = new google.maps.LatLngBounds();
  route.forEach(name => {
    const c = cities.find(x => x.name === name);
    if (c) bounds.extend(new google.maps.LatLng(c.lat, c.lng));
  });

  map.fitBounds(bounds, {
    top: 80,
    bottom: 80,
    left: 80,
    right: 80
  });
}

// ===================== RUN OPTIMIZATION =====================
async function runOptimization() {
  if (!hub || deliveries.length === 0) {
    alert("Set hub & deliveries");
    return;
  }

  const deliveryNames = deliveries.map(d => d.name);
  const priorityCities = window.priorityCities.filter(c =>
    deliveryNames.includes(c)
  );

  try {
    // -------- NORMAL ROUTE --------
    const normalRes = await fetch(`${APP_CONFIG.BACKEND_URL}/api/optimize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startCity: hub.name,
        targets: deliveryNames,
        priority: []
      })
    });

    const normalData = await normalRes.json();
    drawRoute(normalData.route, "normal");
    focusMapOnRoute(normalData.route);

    // -------- PRIORITY ROUTE --------
    const priorityRes = await fetch(`${APP_CONFIG.BACKEND_URL}/api/optimize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startCity: hub.name,
        targets: deliveryNames,
        priority: priorityCities
      })
    });

    const priorityData = await priorityRes.json();
    drawRoute(priorityData.route, "priority");
    focusMapOnRoute(priorityData.route);

    setTotalTime(priorityData.totalTime);
  } catch (err) {
    console.error(err);
    alert("Optimization failed");
  }
}

// ===================== DRAW ROUTE =====================
function drawRoute(order, type) {
  if (!order || order.length < 2) return;

  const origin = cities.find(c => c.name === order[0]);
  const destination = cities.find(c => c.name === order[order.length - 1]);

  const waypoints = order.slice(1, -1).map(name => {
    const c = cities.find(x => x.name === name);
    return { location: c, stopover: true };
  });

  const renderer = type === "priority" ? priorityRenderer : normalRenderer;

  directionsService.route(
    {
      origin,
      destination,
      waypoints,
      travelMode: google.maps.TravelMode.DRIVING
    },
    (result, status) => {
      if (status !== "OK") return;
      renderer.setDirections(result);
    }
  );
}

// ===================== RESET =====================
function resetAll() {
  hub = null;
  deliveries = [];
  window.priorityCities = [];

  hubMarker?.setMap(null);
  normalRenderer.set("directions", null);
  priorityRenderer.set("directions", null);

  document.getElementById("deliveryList").innerHTML = "";
  document.getElementById("priorityList").innerHTML = "";
  setTotalTime(null);
}

// ===================== UI HELPERS =====================
function setTotalTime(minutes) {
  const el = document.getElementById("totalTime");
  if (!minutes) {
    el.textContent = "Total Time: —";
    return;
  }
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  el.textContent = h > 0 ? `Total Time: ${h}h ${m}m` : `Total Time: ${m} min`;
}

function updatePriorityDropdown() {
  const dropdown = document.getElementById("priorityDropdown");
  dropdown.innerHTML = `<option value="">Select city</option>`;
  deliveries
    .filter(d => !window.priorityCities.includes(d.name))
    .forEach(d => {
      const opt = document.createElement("option");
      opt.value = d.name;
      opt.textContent = d.name;
      dropdown.appendChild(opt);
    });
}

function renderPriorityList() {
  const box = document.getElementById("priorityList");
  box.innerHTML = "";
  window.priorityCities.forEach((city, i) => {
    const div = document.createElement("div");
    div.className = "item";
    div.textContent = `${i + 1}. ${city}`;
    box.appendChild(div);
  });
}
