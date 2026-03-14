document.addEventListener("DOMContentLoaded", () => {

const API_KEY = "6534aaf60c08754dbfc41300e3525f21";
let lat = 10.7905;
let lon = 78.7047;

/* WEATHER */
async function getWeather(){
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );

    const data = await res.json();

    document.getElementById("temp").innerText = data.main.temp + " °C";
    document.getElementById("humidity").innerText = data.main.humidity + "%";
    document.getElementById("condition").innerText = data.weather[0].main;

    document.getElementById("weather-icon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}


/* AQI */
async function getAQI(){
    try{
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
        );

        const data = await res.json();
        const aqi = data.list[0].main.aqi;

        // hospital link update
        document.getElementById("hospital-link").href =
        `https://www.google.com/maps/search/hospitals/@${lat},${lon},14z`;

        document.getElementById("aqi-value").innerText = aqi;

        showHealthAdvice(aqi);
        healthWarning(aqi);
        drawCircle(aqi);

    }catch(err){
        console.log("AQI fetch failed:", err);
    }
}

/* AQI CARD COLOR */
function showHealthAdvice(aqi){

    const risk = document.getElementById("risk-level");
    const advice = document.getElementById("health-advice");
    const card = document.getElementById("aqi-card");

    if(aqi === 1){
        card.style.background = "#2ecc71";
        risk.innerText = "GOOD 🟢";
        advice.innerText = "Air is clean. Perfect for outdoor activities.";
    }
    else if(aqi === 2){
        card.style.background = "#f1c40f";
        risk.innerText = "FAIR 🟡";
        advice.innerText = "Air acceptable. Sensitive people be careful.";
    }
    else if(aqi === 3){
        card.style.background = "#e67e22";
        risk.innerText = "MODERATE 🟠";
        advice.innerText = "Pollution present. Wear mask outside.";
    }
    else if(aqi === 4){
        card.style.background = "#e74c3c";
        risk.innerText = "POOR 🔴";
        advice.innerText = "Unhealthy air. Avoid outdoor activity.";
    }
    else{
        card.style.background = "#8e44ad";
        risk.innerText = "SEVERE 🚨";
        advice.innerText = "Dangerous air quality. Stay indoors.";
    }
}

/* ALERT BOX */
function healthWarning(aqi){
const alertBox = document.getElementById("alertBox");

if(aqi<=2){
alertBox.innerHTML="🟢 Air is Safe";
alertBox.style.background="#b7f7b7";
}
else if(aqi==3){
alertBox.innerHTML="🟠 Avoid long outdoor activity";
alertBox.style.background="#ffd59e";
}
else{
alertBox.innerHTML="🔴 Dangerous Air! Stay indoors";
alertBox.style.background="#ff9e9e";
}
}

/* MAP */
const map = L.map('map').setView([lat, lon], 11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

let circle;
function drawCircle(aqi){

    if(circle){
        map.removeLayer(circle);
    }

    let color="green";
    if(aqi==2) color="yellow";
    if(aqi==3) color="orange";
    if(aqi>=4) color="red";

    circle = L.circle([lat, lon],{
        color:color,
        fillColor:color,
        fillOpacity:0.4,
        radius:5000
    }).addTo(map);
}

/* CITY SEARCH */
async function getCity(){
    const city = document.getElementById("cityInput").value;

    const geo = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${city},IN&limit=5&appid=${API_KEY}`
    );

    const loc = await geo.json();

    if(loc.length===0){
        alert("City not found ❌");
        return;
    }

    lat = parseFloat(loc[0].lat);
    lon = parseFloat(loc[0].lon);

    map.setView([lat,lon],11);
    getWeather();
    getAQI();
}
window.getCity=getCity;

/* AREA SEARCH */
function checkArea(){
    const val = document.getElementById("areaSelect").value;
    if(!val){ alert("Select area"); return; }

    const c = val.split(",");
    lat = parseFloat(c[0]);
    lon = parseFloat(c[1]);

    map.setView([lat, lon], 12);
    getWeather();
    getAQI();
}
window.checkArea=checkArea;

/* MAP OPEN */
function openMap(){
window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`);
}
window.openMap=openMap;

/* DARK MODE */
document.getElementById("darkToggle").onclick=()=>{
document.body.classList.toggle("dark");
};

/* AUTO LOAD */
getWeather();
getAQI();

/* AUTO REFRESH 5 MIN */
setInterval(()=>{
getWeather();
getAQI();
},300000);

});