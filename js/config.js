/**
 * CampusFind – Smart Lost and Found Management System
 * Community lost and found configuration
 * Configuration & Campus Knowledge Base
 */

const CAMPUS_CONFIG = {
  APP_NAME: "CampusFind",
  VERSION: "2.4.0-Production",

  // Supabase Configuration
  // Set credentials here to connect a shared Supabase project.
  // When SUPABASE_URL or ANON_KEY is unset or invalid, the system automatically runs
  // on a browser storage for a ready-to-use sample experience.
  SUPABASE_URL: window.localStorage.getItem('campusfind_supabase_url') || "",
  SUPABASE_ANON_KEY: window.localStorage.getItem('campusfind_supabase_anon_key') || "",

  // Standard Item Categories
  CATEGORIES: [
    "Electronics & Gadgets",
    "ID Cards & Documents",
    "Keys & Keychains",
    "Wallets & Purses",
    "Bags & Backpacks",
    "Books & Stationery",
    "Clothing & Wearables",
    "Sports Equipment",
    "Eyewear & Accessories",
    "Other"
  ],

  // Suggested campus locations
  CAMPUS_LOCATIONS: [
    { name: "Block 34 (Computer Labs & IT)", zone: "Academic_Central" },
    { name: "Block 33 (Engineering Block)", zone: "Academic_Central" },
    { name: "Block 32 (Polytechnic & Labs)", zone: "Academic_Central" },
    { name: "Block 38 (Applied Sciences)", zone: "Academic_North" },
    { name: "Block 55 (Business School)", zone: "Academic_East" },
    { name: "Block 56 (Law & Humanities)", zone: "Academic_East" },
    { name: "Central University Library", zone: "Central_Core" },
    { name: "UniMall (Shopping & Food Court)", zone: "Student_Hub" },
    { name: "Block 13 (DSW - Division of Student Welfare)", zone: "Central_Core" },
    { name: "Shanti Devi Mittal Auditorium", zone: "Cultural_Zone" },
    { name: "Baldev Raj Mittal Unipolis", zone: "Cultural_Zone" },
    { name: "Central Mess & Dining Hall", zone: "Mess_Area" },
    { name: "Boys Hostel BH-1 to BH-4", zone: "Residential_Boys" },
    { name: "Boys Hostel BH-5 to BH-8", zone: "Residential_Boys" },
    { name: "Girls Hostel GH-1 to GH-4", zone: "Residential_Girls" },
    { name: "Indoor Sports Complex & Gymnasium", zone: "Sports_Zone" },
    { name: "Main University Gate 1 / 2", zone: "Perimeter" }
  ],

  // Common Color Taxonomy for Attribute Matching
  COLORS: [
    "Black", "White", "Silver / Grey", "Blue", "Navy Blue", 
    "Red", "Brown", "Gold / Yellow", "Green", "Pink / Purple", "Orange", "Multicolor"
  ],

  // Common Brands by Category
  POPULAR_BRANDS: [
    "HP", "Dell", "Lenovo", "Apple", "Asus", "Acer", "Samsung", 
    "Xiaomi", "OnePlus", "Sony", "Boat", "Noise", "Casio", 
    "Wildcraft", "American Tourister", "Skybags", "Campus Store", "Fastrack", "Titan"
  ],

};

// Expose configuration globally
window.CAMPUS_CONFIG = CAMPUS_CONFIG;
