       const API_KEY = 'a204458720335118fe8ed97989538413';
        const districts = [
            {name: "City Centre", lat: 1.5533, lon: 110.3592},
            {name: "Batu Kawa", lat: 1.5034, lon: 110.3134},
            {name: "Tabuan Jaya", lat: 1.5235, lon: 110.3812},
            {name: "Petra Jaya", lat: 1.5833, lon: 110.3500},
            {name: "Kuching Airport", lat: 1.4847, lon: 110.3467},
            {name: "Kota Samarahan", lat: 1.4599, lon: 110.4883},
            {name: "Matang", lat: 1.55998, lon: 110.31942},
            {name: "Moyan", lat: 1.5004, lon: 110.2452},
            {name: "Serian", lat: 1.1670, lon: 110.5665},
            {name: "Lundu", lat: 1.6714, lon: 109.8520},

        ];

        let map;

        // --- MAP LOGIC ---
        function initMap() {
            map = L.map('map', {zoomControl: false}).setView([1.5533, 110.3592], 12);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map);

            districts.forEach(d => {
                L.circleMarker([d.lat, d.lon], {
                    radius: 8, fillColor: "#3b82f6", color: "#fff", weight: 2, fillOpacity: 0.8
                }).addTo(map).bindPopup(d.name);
            });
        }

        // --- RAIN EFFECT LOGIC ---
        function updateRainEffect(active) {
            const container = document.getElementById('rain-effect');
            container.innerHTML = '';
            if (!active) {
                container.style.display = 'none';
                return;
            }
            container.style.display = 'block';
            for (let i = 0; i < 15; i++) {
                const drop = document.createElement('div');
                drop.className = 'drop';
                drop.style.left = Math.random() * 100 + '%';
                drop.style.animationDelay = Math.random() * 1 + 's';
                container.appendChild(drop);
            }
        }

        // --- DATA FETCHING ---
        async function loadDistrictData(lat, lon, name) {
            try {

                const pm25 = aqiData.list[0].components.pm2_5;
                const numericAqi = calculateAqiNumber(pm25);
                const aqiValue = aqiData.list[0].main.aqi; // 1 to 5 scale
                const aqiInfo = aqiLevels[aqiValue] || aqiLevels[1];

                // Update the numerical AQI element
                document.getElementById('val-aqi').innerText = numericAqi;

                const labelEl = document.getElementById('val-aqi-label');
                labelEl.innerText = aqiInfo.label;
                labelEl.className = `text-lg font-bold ml-2 ${aqiInfo.color}`;

                document.getElementById('val-aqi-desc').innerText = `PM2.5: ${pm25.toFixed(1)} µg/m³ — ${aqiInfo.desc}`;





                document.getElementById('sync-status').innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> Syncing...`;

                const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
                const data = await response.json();

                // Update UI
                document.getElementById('main-title').innerHTML = `${name.toUpperCase()} <span class="text-blue-600">ENVIRONMENTAL</span>`;
                document.getElementById('val-humidity').innerText = data.main.humidity;
                document.getElementById('val-wind').innerText = data.wind.speed;
                document.getElementById('val-visibility').innerText = data.visibility / 1000;
                document.getElementById('val-condition').innerText = data.weather[0].description;

                // Animations & Visual Cues
                // 1. Rain
                const isRaining = data.weather[0].main.includes("Rain") || data.main.humidity > 85;
                updateRainEffect(isRaining);

                // 2. Wind Rotation
                const spinSpeed = Math.max(0.2, 3 / (data.wind.speed || 1));
                document.getElementById('wind-fan').style.setProperty('--speed', `${spinSpeed}s`);

                // 3. Flood Risk
                const riskCard = document.getElementById('risk-card');
                const riskLabel = document.getElementById('risk-level');
                if (isRaining && data.main.humidity > 80) {
                    riskCard.className = "card-bright p-6 rounded-[2rem] border-l-8 border-red-500 bg-red-50";
                    riskLabel.innerText = "HIGH FLOOD RISK";
                    riskLabel.className = "text-xs font-bold text-red-600 mt-2 tracking-widest";
                } else {
                    riskCard.className = "card-bright p-6 rounded-[2rem] border-l-8 border-emerald-500 bg-white";
                    riskLabel.innerText = "LOW FLOOD RISK";
                    riskLabel.className = "text-xs font-bold text-emerald-500 mt-2 tracking-widest";
                }

                if (map) map.flyTo([lat, lon], 13);
                document.getElementById('sync-status').innerHTML = `<i class="fa-solid fa-circle-check mr-2 text-emerald-500"></i> Updated: ${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`;

            } catch (err) {
                console.error(err);
                document.getElementById('sync-status').innerText = "Connection Error";
            }
        }

        // --- BUILD TOP GRID ---
        async function buildGrid() {
            const pm25 = aqiData.list[0].components.pm2_5;
            const numericAqi = calculateAqiNumber(pm25);
            const aqiValue = aqiData.list[0].main.aqi;
            const aqiInfo = aqiLevels[aqiValue] || aqiLevels[1];

            card.innerHTML = `
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-tighter">${d.name}</p>
                <div class="flex justify-between items-end mt-1">
                    <p class="text-xl font-extrabold text-slate-800">${Math.round(data.main.temp)}°</p>
                    <div class="text-right">
                        <p class="text-[9px] font-bold ${aqiInfo.color}">AQI: ${numericAqi} ${aqiInfo.label}</p>
                        <p class="text-[9px] font-bold ${data.main.humidity > 80 ? 'text-blue-500' : 'text-slate-400'}">H: ${data.main.humidity}%</p>
                    </div>
                </div>
            `;





            const container = document.getElementById('district-grid');
            container.innerHTML = '';

            for (const d of districts) {
                const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${d.lat}&lon=${d.lon}&appid=${API_KEY}&units=metric`);
                const data = await res.json();

                const card = document.createElement('div');
                card.className = "card-bright p-4 rounded-2xl cursor-pointer";
                card.onclick = () => loadDistrictData(d.lat, d.lon, d.name);

                card.innerHTML = `
                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-tighter">${d.name}</p>
                    <div class="flex justify-between items-end mt-1">
                        <p class="text-xl font-extrabold text-slate-800">${Math.round(data.main.temp)}°</p>
                        <p class="text-[9px] font-bold ${data.main.humidity > 80 ? 'text-blue-500' : 'text-slate-400'}">H: ${data.main.humidity}%</p>
                    </div>
                `;
                container.appendChild(card);
            }
        }

        // Calculate US EPA AQI number based on PM2.5 concentration (µg/m³)
        function calculateAqiNumber(pm25) {
            if (pm25 <= 12.0) return Math.round(((50 - 0) / (12.0 - 0)) * (pm25 - 0) + 0);
            if (pm25 <= 35.4) return Math.round(((100 - 51) / (35.4 - 12.1)) * (pm25 - 12.1) + 51);
            if (pm25 <= 55.4) return Math.round(((150 - 101) / (55.4 - 35.5)) * (pm25 - 35.5) + 101);
            if (pm25 <= 150.4) return Math.round(((200 - 151) / (150.4 - 55.5)) * (pm25 - 55.5) + 151);
            if (pm25 <= 250.4) return Math.round(((300 - 201) / (250.4 - 150.5)) * (pm25 - 150.5) + 201);
            if (pm25 <= 500.4) return Math.round(((500 - 301) / (500.4 - 250.5)) * (pm25 - 250.5) + 301);
            return 500;
        }

        window.onload = () => {
            initMap();
            buildGrid();
            // Default load
            loadDistrictData(districts[0].lat, districts[0].lon, districts[0].name);
        };