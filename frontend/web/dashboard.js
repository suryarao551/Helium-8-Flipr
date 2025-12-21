let map;
let hub = null;
let deliveries = [];
let hubMarker = null;
let deliveryMarkers = [];
let routeLine = null;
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
    mapTypeControl: false
  });
}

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
    if (deliveries.some(d => d.name === city.name)) return;
    deliveries.push(city);
    renderDeliveries();
    placeDeliveries();
  };

  document.getElementById("runBtn").onclick = runOptimization;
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
}

async function runOptimization() {
  if (!hub || deliveries.length === 0) {
    return alert("Set hub & deliveries");
  }

  const res = await fetch(`${APP_CONFIG.BACKEND_URL}/api/optimize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      startCity: hub.name,
      targets: deliveries.map(d => d.name),
      algorithm: "GA_ACO_SA"
    })
  });

  const data = await res.json();
drawRoute(data.route);
setTotalTime(data.totalTime); // ✅ ADD THIS

}

function drawRoute(order) {
  if (routeLine) routeLine.setMap(null);

  const path = order.map(name => cities.find(c => c.name === name));

  routeLine = new google.maps.Polyline({
    map,
    path,
    strokeColor: "#2563eb",
    strokeWeight: 6
  });

  const bounds = new google.maps.LatLngBounds();
  path.forEach(p => bounds.extend(p));
  map.fitBounds(bounds);
}

function resetAll() {
  hub = null;
  deliveries = [];
  hubMarker?.setMap(null);
  deliveryMarkers.forEach(m => m.setMap(null));
  routeLine?.setMap(null);
  deliveryMarkers = [];
  document.getElementById("deliveryList").innerHTML = "";
  setTotalTime(null);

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

