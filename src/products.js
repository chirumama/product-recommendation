// 1. Your original top 10 products
const INITIAL_PRODUCTS = [
  { id: 1, name: "Pixel 6a", category: "Phone", price: 399, description: "Compact Android phone with great camera and stock Android." },
  { id: 2, name: "Samsung Galaxy A55", category: "Phone", price: 349, description: "Mid-range phone with AMOLED display and good battery life." },
  { id: 3, name: "iPhone SE (2022)", category: "Phone", price: 429, description: "Budget iPhone with A15 chip and compact design." },
  { id: 4, name: "OnePlus Nord CE 4", category: "Phone", price: 299, description: "Smooth performance with OxygenOS and fast charging." },
  { id: 5, name: "Redmi Note 13 Pro", category: "Phone", price: 259, description: "Value for money with big battery and good camera." },
  { id: 6, name: "Realme 12 Plus", category: "Phone", price: 279, description: "Balanced phone with decent performance and design." },
  { id: 7, name: "Motorola Edge 40 Neo", category: "Phone", price: 319, description: "Clean UI, good performance and great display." },
  { id: 8, name: "Nothing Phone (2a)", category: "Phone", price: 349, description: "Unique design, clean software and smooth performance." },
  { id: 9, name: "Poco X6 Pro", category: "Phone", price: 269, description: "Powerful performance focused on gamers and heavy users." },
  { id: 10, name: "Galaxy S23 FE", category: "Phone", price: 499, description: "Flagship-like features at the edge of the budget range." }
];

// 2. Helper lists for realistic random generation
const BRANDS = ["Samsung", "Xiaomi", "Oppo", "Vivo", "Realme", "Motorola", "Honor", "Infinix", "Tecno", "Nokia"];
const SERIES = ["Galaxy M", "Redmi", "Reno", "V-Series", "Narzo", "G-Power", "Magic", "Note", "Spark", "G-Series"];
const ADJECTIVES = ["Reliable", "Sleek", "Powerful", "All-day", "Fast", "Durable", "Stylish", "Budget-friendly"];
const FEATURES = ["50MP Camera", "5000mAh Battery", "120Hz Screen", "Fast Charging", "Stereo Speakers", "OLED Display"];

// 3. Generator Function
const generateMoreProducts = (startId, count) => {
  return Array.from({ length: count }, (_, i) => {
    // Pick random attributes
    const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
    const series = SERIES[Math.floor(Math.random() * SERIES.length)];
    const modelNum = Math.floor(Math.random() * 90) + 10; // Random number 10-99
    const suffix = Math.random() > 0.5 ? "Pro" : "5G"; // Random suffix
    
    // Random Price between 150 and 600
    const randomPrice = Math.floor(Math.random() * (600 - 150 + 1)) + 150;
    
    // Construct Description
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const feat = FEATURES[Math.floor(Math.random() * FEATURES.length)];

    return {
      id: startId + i,
      name: `${brand} ${series} ${modelNum} ${suffix}`,
      category: "Phone",
      price: randomPrice,
      description: `${adj} smartphone featuring ${feat} and modern design.`
    };
  });
};

// 4. Export the combined list (10 Original + 40 Generated = 50 Total)
export const PRODUCTS = [
  ...INITIAL_PRODUCTS,
  ...generateMoreProducts(11, 40) 
];

// Optional: Log to console to verify if running in a script
// console.log(PRODUCTS);