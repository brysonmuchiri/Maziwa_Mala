// ===========================================
// 1. Product Catalog (Maziwa Mala & Yoghurt)
// =============================================

const PRODUCTS = [
    // --- MAZIWA MALA ---
    {
        id: "mala-1l",
        category: "Maziwa Mala",
        name:"Maziwa Mala (1 Litre)",
        sizeLabel: "1 Litre Bottle * Retail",
        description: "Fresh, creamy, 100% natural Maziwa Mala fermented daily.",
        price: 120,
        image: "maziwa_mala_1L.png",
        badge: ""
    },
    {
        id: "mala-500ml",
        category: "Maziwa Mala",
        name: "Maziwa Mala (500ml)",
        sizeLabel: "500ml Bottle * Retail",
        description: "Convenient 500ml bottle of authentic, natural Maziwa Mala.",
        price: 60,
        image: "maziwa_mala_500ml.png",
        badge: ""
    },
    {
        id: "mala-250ml",
        category: "Maziwa Mala",
        name: "Maziwa Mala (250ml)",
        sizeLabel: "250ml Bottle • Retail",
        description: "Personal-size 250ml bottle for a quick, refreshing drink.",
        price: 30,
        image: "maziwa_mala_250ml.png",
        badge: ""
    },
    {
        id: "mala-1l-wholesale",
        category: "Maziwa Mala",
        name: "Maziwa Mala 1L (Wholesale)",
        sizeLabel: "1 Litre Bottle • Wholesale Rate",
        description: "Wholesale rate at KES 100 per 1L bottle for shops and bulk buyers.",
        price: 100,
        image: "maziwa_mala_wholesale.png",
        badge: "WHOLESALE"
    },

    // --- YOGHURT ---
    {
        id: "yoghurt-1l",
        category: "Yoghurt",
        name: "Fresh Yoghurt (1 Litre)",
        sizeLabel: "1 Litre Bottle • Yoghurt",
        description: "Thick, smooth, and deliciously creamy 1L natural yoghurt.",
        price: 200,
        image: "yoghurt_1L.png",
        badge: "YOGHURT"
    },
    {
        id: "yoghurt-500ml",
        category: "Yoghurt",
        name: "Fresh Yoghurt (500ml)",
        sizeLabel: "500ml Bottle • Yoghurt",
        description: "Rich and creamy 500ml yoghurt made from 100% fresh farm milk.",
        price: 100,
        image: "yoghurt_500ml.png",
        badge: "YOGHURT"
    },
    {
        id: "yoghurt-250ml",
        category: "Yoghurt",
        name: "Fresh Yoghurt (250ml)",
        sizeLabel: "250ml Bottle • Yoghurt",
        description: "Handy 250ml snack bottle of smooth, fresh yoghurt.",
        price: 50,
        image: "yoghurt_250ml.png",
        badge: "YOGHURT"
    },

    // --- FRESH MILK ---
    {
        id: "milk-1l",
        category: "Milk",
        name: "Fresh Farm Milk (1 Litre)",
        sizeLabel: "1 Litre * Retail",
        description: "Pure, unskimmed morning farm milk chilled fresh daily.",
        price: 80,
        image: "milk_1L.png",
        badge: "MILK"
    },
    {
        id:"milk-1L-wholesale",
        category: "Milk",
        name: "Fresh Milk 1L (Wholesale)",
        sizeLabel: "1 Litre * Wholesale Rate",
        description:  "Wholesale rate at KES 70 per 1L for shops, hotels, and bulk buyers.",
        price: 70,
        image: "milk_wholesale.jpeg",
        badge: "WHOLESALE"
    },
];

// ===========================================
// 2. Business, Delivery & Supabase Config
// ===========================================

const BUSINESS_CONFIG = {
    whatsappNumber: "254792707443",
    pochiNumberDisplay: "0792 707 443 (+254792707443)",
    pochiRawNumber: "0792707443",
    pickupLocation: "Samsong Highway past Joy Millers, Kutus, Kirinyaga County",
    kerugoyaDeliveryFee: 50,
    supabaseUrl: "https://YOUR_PROJECT_ID.supabase.co",
    supabaseAnonKey: "YOUR_SUPABASE_ANON_PUBLIC_KEY"
};