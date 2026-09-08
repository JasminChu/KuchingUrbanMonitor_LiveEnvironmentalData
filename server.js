const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/apims', async (req, res) => {
    const doeUrl = 'https://eqms.doe.gov.my/api3/publicmapproxy/PUBLIC_DISPLAY/CAQM_MCAQM_Current_Reading/MapServer/0/query?f=json&outFields=*&returnGeometry=false&spatialRel=esriSpatialRelIntersects&where=1=1';
    
    try {
        const response = await fetch(doeUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`DOE Server error: ${response.status}`);
        }

        const rawData = await response.json();
        
        // Parse and clean features specifically for STATION_LOCATION, API, and CLASS
        const cleanStations = [];
        if (rawData && rawData.features) {
            rawData.features.forEach(item => {
                const attr = item.attributes || {};
                
                const location = attr.STATION_LOCATION || attr.LOCATION || attr.STATION || "";
                const apiStr = attr.API || attr.IPU || attr.API_VALUE || "0";
                const apiClass = attr.CLASS || attr.STATUS || attr.CATEGORY || "Good";

                const parsedApi = parseInt(apiStr, 10);

                if (location) {
                    cleanStations.push({
                        station_location: location.trim(),
                        api: isNaN(parsedApi) ? 0 : parsedApi,
                        class: apiClass.trim(),
                        raw_attributes: attr
                    });
                }
            });
        }

        res.json({ status: "ok", count: cleanStations.length, stations: cleanStations });
    } catch (error) {
        console.error('DOE Endpoint Error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});