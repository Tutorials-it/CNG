require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------------
// NEARBY CNG SEARCH ROUTE
// ---------------------------
app.get("/nearby", async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: "lat & lng required" });
  }

  try {
    // Construct Places API Nearby Search URL
    const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
    url.searchParams.append("key", process.env.GOOGLE_API_KEY);
    url.searchParams.append("location", `${lat},${lng}`);
    url.searchParams.append("radius", "5000"); // 5 km radius
    url.searchParams.append("keyword", "cng"); // look for CNG stations

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.error_message) {
      console.error(data.error_message);
      return res.status(500).json({ error: data.error_message });
    }

    // Simplify results
    const results = (data.results || []).map(place => ({
      name: place.name,
      address: place.vicinity,
      location: place.geometry.location,
      types: place.types
    }));

    res.json(results);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error fetching data" });
  }
});

// ---------------------------
// START SERVER
// ---------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 CNG Backend Running on http://localhost:${PORT}`);
});
