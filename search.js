// api/search.js
// Place this file in your project's /api directory for Vercel deployment

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { lat, lng, radius } = req.query;

  if (!lat || !lng || !radius) {
    return res.status(400).json({ 
      error: 'Missing required parameters: lat, lng, radius' 
    });
  }

  try {
    // Fetch businesses
    const businessUrl = `https://data.cityofnewyork.us/resource/w7w3-xahh.json?$limit=50&$where=within_circle(location, ${lat}, ${lng}, ${radius})`;
    const businessResponse = await fetch(businessUrl);
    const businesses = businessResponse.ok ? await businessResponse.json() : [];

    // Fetch permits
    const permitUrl = `https://data.cityofnewyork.us/resource/ic3t-wcy2.json?$limit=30&$where=within_circle(gis_latitude_longitude, ${lat}, ${lng}, ${radius})&$order=pre__filing_date DESC`;
    const permitResponse = await fetch(permitUrl);
    const permits = permitResponse.ok ? await permitResponse.json() : [];

    res.status(200).json({
      success: true,
      businesses,
      permits,
      location: { lat, lng, radius }
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch data from NYC Open Data',
      details: error.message 
    });
  }
}