import { supabase } from '../lib/supabase';

/**
 * Normalizes and Merges MarketCheck + NHTSA
 * Includes Fallback for "Generic" data (CA/USA) found in older vehicles
 */
const normalizeHybrid = (marketData, nhtsaData, vin, regionId) => {
  // Helper to extract values from MarketCheck's generic array if specific build is missing
  const genericCA = marketData.generic?.[0]?.CA || [];
  const findGeneric = (key) => genericCA.find(item => item[key])?.[key];

  // Helper to scan MarketCheck features array
  const hasFeature = (terms) => {
    return marketData.features?.STANDARD?.some(f => 
      terms.some(term => f.description.toLowerCase().includes(term.toLowerCase()))
    ) || false;
  };

  const toMM = (inches) => inches ? Math.round(inches * 25.4) : null;

  const vehicle = {
    vin: vin,
    // Hybrid Mapping Hierarchy: 
    // 1. MarketCheck Specific -> 2. MarketCheck Generic -> 3. NHTSA
    make: marketData.make || findGeneric('make') || nhtsaData.Make || "Unknown",
    model: marketData.model || findGeneric('model') || nhtsaData.Model || "Unknown",
    year: parseInt(marketData.year || findGeneric('year') || nhtsaData.ModelYear) || 0,
    trim: marketData.trim || findGeneric('trim') || nhtsaData.Trim || "",
    submodel: marketData.version || findGeneric('version') || nhtsaData.Series || "",
    
    body_style: marketData.body_type || nhtsaData.BodyClass || "",
    doors: parseInt(marketData.doors || nhtsaData.Doors) || null,
    seats: parseInt(marketData.seating_capacity || nhtsaData.NumberOfSeats) || null,

    // Powertrain
    fuel_type: marketData.fuel_type || findGeneric('fuel_type') || nhtsaData.FuelTypePrimary || "",
    engine_type: marketData.engine || findGeneric('engine') || nhtsaData.EngineModel || "",
    engine_size_liters: parseFloat(marketData.engine?.match(/(\d+\.\d+)/)?.[1]) || parseFloat(nhtsaData.DisplacementL) || null,
    drive_type: marketData.drivetrain || findGeneric('drivetrain') || nhtsaData.DriveType || "",
    
    // Feature Flags (Only available if specific history is found)
    has_leather_seats: hasFeature(['Leather']),
    has_apple_carplay: hasFeature(['Apple Carplay']),
    has_android_auto: hasFeature(['Android Auto']),
    has_360_camera: hasFeature(['360 View Camera', 'Surround View']),
    has_adaptive_cruise: hasFeature(['Adaptive Cruise', 'ACC']),
    has_blind_spot_monitor: hasFeature(['Blind Spot Monitor']),
    has_lane_keep_assist: hasFeature(['Lane Keeping Assistance', 'LKA']),
    has_heated_seats: hasFeature(['Heated Seats', 'Heated Front Seats', 'Front Heated Seats']),
    has_heated_steering: hasFeature(['Heated Steering Wheel']),
    has_sunroof: hasFeature(['Sunroof', 'Moonroof', 'Panoramic Roof', 'Power Sunroof']),
    has_navigation: hasFeature(['Navigation System', 'GPS Navigation', 'Navigation']),
    has_backup_camera: hasFeature(['Backup Camera', 'Rear View Camera', 'Rearview Camera', 'Rear Camera']),
    has_remote_start: hasFeature(['Remote Start', 'Remote Engine Start']),
    has_third_row: hasFeature(['Third Row Seating', '3rd Row Seating', 'Third Row']),
    has_ventilated_seats: hasFeature(['Ventilated Seats', 'Cooled Seats', 'Ventilated Front Seats']),

    // Performance/Value Data
    city_mpg: marketData.city_mpg || null,
    highway_mpg: marketData.highway_mpg || null,
    combined_msrp: marketData.combined_msrp || null,
    exterior_color_name: marketData.exterior_color?.name || "",
    interior_color_name: marketData.interior_color?.name || "",

    // DIMENSIONS (Converted to Metric)
    length_mm: toMM(marketData.length),
    width_mm: toMM(marketData.width),
    height_mm: toMM(marketData.height),

    // BOTH RAW DATA BLOCKS
    marketcheck_raw: marketData,
    nhtsa_raw: nhtsaData,
    
    // Metadata for tracking
    data_source: marketData.reason === "NO HISTORY FOUND" ? "NHTSA-Generic-Fallback" : "High-Fidelity",
    last_updated: new Date().toISOString()
  };

  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`.trim(),
    vehicle
  };
};

/**
 * FETCHERS
 */
const fetchNHTSA = async (vin) => {
  const res = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${vin}?format=json`);
  const data = await res.json();
  return data.Results.reduce((acc, item) => {
    if (item.Variable) acc[item.Variable] = item.Value;
    return acc;
  }, {});
};

const fetchMarketCheck = async (vin) => {
  const apiKey = import.meta.env.PUBLIC_MARKETCHECK_API_KEY;
  const res = await fetch(`https://api.marketcheck.com/v2/decode/car/neovin/${vin}/specs?api_key=${apiKey}`, {
    headers: { 'Accept': 'application/json' }
  });
  return res.ok ? await res.json() : {};
};

/**
 * EXPORTED SERVICE: Database-First Strategy
 */
export const lookupVehicle = async (regionId, vin) => {
  try {
    // 1. Check local DB cache
    const { data: cached } = await supabase.from('vehicles').select('*').eq('vin', vin).maybeSingle();
    
    if (cached) {
      console.log("🚀 Cache Hit: Local DB");
      return { 
        title: `${cached.year} ${cached.make} ${cached.model} ${cached.trim}`.trim(), 
        vehicle: cached, 
        source: "Local-DB" 
      };
    }

    // 2. Parallel Fetch (NHTSA + MarketCheck)
    console.log("🌐 Cache Miss: Fetching Hybrid Data...");
    const [marketResult, nhtsaResult] = await Promise.all([
      fetchMarketCheck(vin),
      fetchNHTSA(vin)
    ]);

    // 3. Normalize and Combine
    const normalized = normalizeHybrid(marketResult, nhtsaResult, vin, regionId);

    // 4. Update the Database Library
    const { error: upsertError } = await supabase.from('vehicles').upsert(normalized.vehicle);
    if (upsertError) console.error("Auto-Cache Error:", upsertError.message);

    return normalized;

  } catch (err) {
    console.error("Vehicle Service Error:", err);
    throw err;
  }
};