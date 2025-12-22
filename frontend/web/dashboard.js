let map;
let hub = null;
let deliveries = [];
let hubMarker = null;
let deliveryMarkers = [];
window.priorityCities = [];


let directionsService;
let directionsRenderer;


let directionsRendererPriority;
let directionsRendererNormal;

let normalRenderer, priorityRenderer;
let normalMarkers = [];
let priorityMarkers = [];



let cities = [];


(async function start() {
  await window.MAPS_LOADER.load();
  await loadCities();
  initMap();
  bindUI();
})();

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

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: APP_CONFIG.DEFAULT_CENTER,
    zoom: APP_CONFIG.DEFAULT_ZOOM,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true
  });

  directionsService = new google.maps.DirectionsService();

  // ⬛ NORMAL (NO PRIORITY)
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

  // 🔵 PRIORITY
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



function bindUI() {
  // ================= HUB =================
  document.getElementById("setHubBtn").onclick = () => {
    const name = hubSelect.value;
    if (!name) return alert("Select hub");

    hub = cities.find(c => c.name === name);
    if (!hub) return;

    placeHub();
  };

  // ================= ADD DELIVERY =================
  document.getElementById("addDeliveryBtn").onclick = () => {
    const name = deliverySelect.value;
    if (!name) return;

    const city = cities.find(c => c.name === name);
    if (!city) return;

    // ❌ prevent duplicate delivery
    if (deliveries.some(d => d.name === city.name)) return;

    deliveries.push(city);

    renderDeliveries();

    // ✅ KEEP PRIORITY DROPDOWN IN SYNC
    updatePriorityDropdown();
  };

  // ================= ADD PRIORITY =================
  document.getElementById("addPriorityBtn").onclick = () => {
  const dropdown = document.getElementById("priorityDropdown");
  const cityName = dropdown.value;

  if (!cityName) return;

  // ❌ DOM se nahi, ARRAY se check karo
  if (window.priorityCities.includes(cityName)) return;

  window.priorityCities.push(cityName);

  console.log("✅ priorityCities:", window.priorityCities);

  renderPriorityList();
  updatePriorityDropdown();
};


  // ================= RUN =================
  document.getElementById("runBtn").onclick = runOptimization;

  // ================= RESET =================
  document.getElementById("resetBtn").onclick = resetAll;
}



function placeHub() {
  if (hubMarker) hubMarker.setMap(null);
  hubMarker = new google.maps.Marker({
    map,
    position: hub,
    label: "H"
  });
  map.panTo(hub);
}

function placeDeliveries() {
  deliveryMarkers.forEach(m => m.setMap(null));
  deliveryMarkers = deliveries.map((d, i) =>
    new google.maps.Marker({
      map,
      position: d,
      label: String(i + 1)
    })
  );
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

async function runOptimization() {
  if (!hub || deliveries.length === 0) {
    alert("Set hub & deliveries");
    return;
  }

  const deliveryNames = deliveries.map(d => d.name);

  // 🔐 safety
  const priorityCities = Array.isArray(window.priorityCities)
    ? window.priorityCities.filter(c => deliveryNames.includes(c))
    : [];

  console.log("📦 Deliveries:", deliveryNames);
  console.log("⭐ Priority cities (clean):", priorityCities);

  try {
    // =====================================================
    // 1️⃣ NORMAL ROUTE (NO PRIORITY) — ⬛ BLACK
    // =====================================================
    const normalRes = await fetch(`${APP_CONFIG.BACKEND_URL}/api/optimize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startCity: hub.name,
        targets: deliveryNames,
        priority: [],                 // ❌ explicitly empty
        algorithm: "GA_ACO_SA"
      })
    });

    if (!normalRes.ok) {
      const t = await normalRes.text();
      throw new Error("Normal route failed: " + t);
    }

    const normalData = await normalRes.json();
    console.log("⬛ Normal route:", normalData.route);

    // ⬛ draw BLACK route
    drawRoute(normalData.route, "normal");


    // =====================================================
    // 2️⃣ PRIORITY ROUTE — 🔵 BLUE
    // =====================================================
    const priorityRes = await fetch(`${APP_CONFIG.BACKEND_URL}/api/optimize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startCity: hub.name,
        targets: deliveryNames,
        priority: priorityCities,     // ✅ actual priority array
        algorithm: "GA_ACO_SA"
      })
    });

    if (!priorityRes.ok) {
      const t = await priorityRes.text();
      throw new Error("Priority route failed: " + t);
    }

    const priorityData = await priorityRes.json();
    console.log("🔵 Priority route:", priorityData.route);

    // 🔵 draw BLUE route
    drawRoute(priorityData.route, "priority");

    // ⏱️ show time of PRIORITY route
    setTotalTime(priorityData.totalTime);

  } catch (err) {
    console.error("❌ Optimization error:", err);
    alert("Route optimization failed. Check console.");
  }
}


function drawRoute(order, type) {
  if (!order || order.length < 2) return;

  const origin = cities.find(c => c.name === order[0]);
  const destination = cities.find(c => c.name === order[order.length - 1]);

  const waypoints = order.slice(1, -1).map(name => {
    const c = cities.find(x => x.name === name);
    return { location: toLatLng(c), stopover: true };
  });

  const renderer = new google.maps.DirectionsRenderer({
    map,
    suppressMarkers: true,
    preserveViewport: true,
    polylineOptions: {
      strokeColor: type === "priority" ? "#2563eb" : "#000000",
      strokeWeight: type === "priority" ? 6 : 4,
      strokeOpacity: 0.9,
      zIndex: type === "priority" ? 2 : 1
    }
  });

  directionsService.route(
    {
      origin: toLatLng(origin),
      destination: toLatLng(destination),
      waypoints,
      travelMode: google.maps.TravelMode.DRIVING
    },
    (result, status) => {
      if (status !== "OK") {
        console.error("Directions failed:", status);
        return;
      }

      renderer.setDirections(result);

      const legs = result.routes[0].legs;

      legs.forEach((leg, i) => {
        const from = leg.start_location;
        const to = leg.end_location;

        const offsetPos = getPerpendicularOffset(from, to, type);

        new google.maps.Marker({
          map,
          position: offsetPos,
          icon: createNumberedIcon(
            i + 1,
            type === "priority" ? "#2563eb" : "#000000"
          ),
          zIndex: type === "priority" ? 100 : 50
        });
      });
    }
  );
}


function resetAll() {
  hub = null;
  deliveries = [];
  window.priorityCities = []; // ✅ CLEAR ARRAY

  hubMarker?.setMap(null);
  deliveryMarkers.forEach(m => m.setMap(null));
  deliveryMarkers = [];

  directionsRenderer?.set("directions", null);

  document.getElementById("deliveryList").innerHTML = "";
  document.getElementById("priorityList").innerHTML = "";

  setTotalTime(null);
  updatePriorityDropdown();

  console.log("🔁 Reset done");
}

function setTotalTime(minutes) {
  const el = document.getElementById("totalTime");
  if (!el) return;

  if (minutes == null) {
    el.textContent = "Total Time: —";
    return;
  }

  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);

  el.textContent =
    h > 0
      ? `Total Time: ${h}h ${m}m`
      : `Total Time: ${m} min`;
}

function extractAndSaveEdges(result) {
  const legs = result.routes[0].legs;

  legs.forEach(leg => {
    fetch(`${APP_CONFIG.BACKEND_URL}/api/ai/add-edge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: leg.start_address.split(",")[0],
        to: leg.end_address.split(",")[0],
        road_distance_km: +(leg.distance.value / 1000).toFixed(2),
        travel_time_min: +(leg.duration.value / 60).toFixed(2)
      })
    });
  });
}

function placeMarkersFromRoute(route) {
  deliveryMarkers.forEach(m => m.setMap(null));
  deliveryMarkers = [];

  route.legs.forEach((leg, i) => {
    const marker = new google.maps.Marker({
      map,
      position: leg.end_location,
      label: String(i + 1)
    });
    deliveryMarkers.push(marker);
  });
}


function toLatLng(city) {
  if (!city || city.lat == null || city.lng == null) {
    console.error("Invalid city for LatLng:", city);
    return null;
  }
  return new google.maps.LatLng(city.lat, city.lng);
}

function updatePriorityDropdown() {
  const dropdown = document.getElementById("priorityDropdown");
  dropdown.innerHTML = `<option value="">Select city</option>`;

  deliveries
    .filter(d => !priorityCities.includes(d.name))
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


function placeBlackMarkers(route) {
  deliveryMarkers.forEach(m => m.setMap(null));
  deliveryMarkers = [];

  route.legs.forEach((leg, i) => {
    const marker = new google.maps.Marker({
      map,
      position: leg.end_location,
      label: {
        text: String(i + 1),
        color: "white"
      },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#000000",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2
      }
    });

    deliveryMarkers.push(marker);
  });
}

function offsetLatLng(latLng, type, index = 0) {
  const OFFSET = 0.00035; // 👈 tweak if needed

  const direction = type === "priority" ? 1 : -1;

  return {
    lat: latLng.lat() + direction * OFFSET,
    lng: latLng.lng() + direction * OFFSET
  };
}


function getPerpendicularOffset(from, to, type) {
  const OFFSET = 0.0008; // visible separation

  const fromLat = from.lat();
  const fromLng = from.lng();
  const toLat = to.lat();
  const toLng = to.lng();

  const dx = toLng - fromLng;
  const dy = toLat - fromLat;

  const length = Math.sqrt(dx * dx + dy * dy) || 1;

  const px = -dy / length;
  const py = dx / length;

  const dir = type === "priority" ? 1 : -1;

  return {
    lat: toLat + py * OFFSET * dir,
    lng: toLng + px * OFFSET * dir
  };
}


function createNumberedIcon(number, color) {
  return {
    url:
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36">
          <circle cx="18" cy="18" r="16" fill="${color}" />
          <text x="18" y="23"
            font-size="14"
            font-weight="bold"
            text-anchor="middle"
            fill="white">${number}</text>
        </svg>
      `),
    scaledSize: new google.maps.Size(36, 36),
    anchor: new google.maps.Point(18, 18)
  };
}


function toLatLng(city) {
  return { lat: city.lat, lng: city.lng };
}
