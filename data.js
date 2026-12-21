// ============================================================================
// Swiggy Dabba — Campus Kitchens, Menus & Plan Data
// Easy to read and edit in one place.
// ============================================================================

const HOSTELS = {
  "hostel-a": {
    name: "Hostel A · Main Gate",
    area: "North Campus · Gate Rack 2",
    batchCount: 14,
    defaultWindow: "12:30 – 1:00 PM"
  },
  "north-block-b": {
    name: "Hostel Block B · North Gate",
    area: "North Campus · Security Desk Drop",
    batchCount: 19,
    defaultWindow: "12:30 – 1:00 PM"
  },
  "sector-4-pg": {
    name: "Sector 4 · Student PG Lane",
    area: "0.9 km from Main Gate · Pocket C",
    batchCount: 9,
    defaultWindow: "1:00 – 1:30 PM"
  }
};

const KITCHENS = [
  {
    id: "katori",
    name: "Katori Home Kitchen",
    cookNote: "Run by Meenakshi & team · Sector 2",
    pureVeg: true,
    rating: 4.7,
    reviews: "310+",
    distance: "0.8 km",
    pricePerMeal: 120,
    breakfastPrice: 85,
    fssai: "20824001004128",
    image: "images/kitchen-katori.jpg",
    packaging: "3-tier steel / foil-sealed dabba",
    todayMeals: {
      Breakfast: "2 Aloo Pyaz Paratha, Fresh Curd, Homemade Pickle",
      Lunch: "Arhar Dal Tadka, Aloo Gobhi Adraki, 4 Phulka Roti, Jeera Rice",
      Dinner: "Paneer Bhurji, Kali Masoor Dal, 4 Phulka Roti, Salad"
    },
    weeklyMenu: [
      { day: "Mon", menu: "Rajma Masala, Jeera Aloo, 4 Phulka, Steamed Rice" },
      { day: "Tue", menu: "Arhar Dal Tadka, Aloo Gobhi, 4 Phulka, Jeera Rice" },
      { day: "Wed", menu: "Kadhi Pakora, Bhindi Masala, 4 Phulka, Rice" },
      { day: "Thu", menu: "Chole Homestyle, Mix Veg, 4 Phulka, Pulao" },
      { day: "Fri", menu: "Dal Makhani (light), Matar Paneer, 4 Phulka, Rice" }
    ]
  },
  {
    id: "maas-rasoi",
    name: "Maa's Rasoi",
    cookNote: "Homestyle North Indian · Old Campus Rd",
    pureVeg: true,
    rating: 4.8,
    reviews: "480+",
    distance: "1.1 km",
    pricePerMeal: 115,
    breakfastPrice: 80,
    fssai: "20824001003892",
    image: "images/kitchen-maas.jpg",
    packaging: "Tamper-sealed compartmental box",
    todayMeals: {
      Breakfast: "Poha with Peanuts & Sev, 2 Masala Idli, Coconut Chutney",
      Lunch: "Moong Dal Fry, Bhindi Do Pyaza, 4 Tawa Roti, Steamed Rice, Curd",
      Dinner: "Sev Tamatar, Chana Dal, 4 Tawa Roti, Jeera Rice"
    },
    weeklyMenu: [
      { day: "Mon", menu: "Chana Dal, Lauki Chana, 4 Tawa Roti, Rice, Boondi Raita" },
      { day: "Tue", menu: "Moong Dal Fry, Bhindi Do Pyaza, 4 Tawa Roti, Rice" },
      { day: "Wed", menu: "Rajma Gharwala, Aloo Methi, 4 Tawa Roti, Jeera Rice" },
      { day: "Thu", menu: "Yellow Dal Tadka, Baingan Bharta, 4 Tawa Roti, Rice" },
      { day: "Fri", menu: "Punjabi Kadhi, Aloo Matar, 4 Tawa Roti, Steamed Rice" }
    ]
  },
  {
    id: "nimbu",
    name: "Nimbu Tiffin Co.",
    cookNote: "Balanced Veg & Non-Veg meals · Market Lane",
    pureVeg: false,
    rating: 4.6,
    reviews: "245+",
    distance: "1.4 km",
    pricePerMeal: 125,
    nonVegAddon: 20,
    breakfastPrice: 90,
    fssai: "20824001005510",
    image: "images/kitchen-nimbu.jpg",
    packaging: "Tamper-banded steel dabba",
    todayMeals: {
      Breakfast: "2 Masala Omelette / Paneer Toast + Poha Bowl",
      Lunch: "Homestyle Chicken Curry (or Matar Paneer), Dal Fry, 3 Roti, Rice",
      Dinner: "Egg Tadka (or Palak Corn), Arhar Dal, 3 Phulka Roti, Rice"
    },
    weeklyMenu: [
      { day: "Mon", menu: "Egg Curry / Aloo Matar, Yellow Dal, 3 Phulka, Rice" },
      { day: "Tue", menu: "Homestyle Chicken / Matar Paneer, Dal Fry, 3 Phulka, Rice" },
      { day: "Wed", menu: "Chicken Keema Matar / Mix Veg, Masoor Dal, 3 Phulka, Rice" },
      { day: "Thu", menu: "2-Egg Masala / Kadhai Veg, Arhar Dal, 3 Phulka, Jeera Rice" },
      { day: "Fri", menu: " Tari Chicken / Shahi Paneer, Dal Tadka, 3 Phulka, Pulao" }
    ]
  },
  {
    id: "hostel-tiffin",
    name: "Campus Dabba Kitchen",
    cookNote: "Budget student tiffins · 600m from Hostel A",
    pureVeg: false,
    rating: 4.4,
    reviews: "195+",
    distance: "0.6 km",
    pricePerMeal: 110,
    nonVegAddon: 15,
    breakfastPrice: 75,
    fssai: "20824001002944",
    image: "images/hero-dabba.jpg",
    packaging: "Foil-packed insulated meal box",
    todayMeals: {
      Breakfast: "3 Poori + Aloo Bhaji or Besan Chilla (2 pcs) with Curd",
      Lunch: "Black Chana Masala, Seasonal Sabzi (or Egg Curry), 4 Roti, Rice",
      Dinner: "Dal Fry, Aloo Beans, 4 Tawa Roti, Steamed Rice"
    },
    weeklyMenu: [
      { day: "Mon", menu: "Yellow Dal, Aloo Patta Gobhi, 4 Roti, Rice" },
      { day: "Tue", menu: "Black Chana / Egg Curry, Mix Veg, 4 Roti, Rice" },
      { day: "Wed", menu: "Lobia Masala, Aloo Jeera, 4 Roti, Rice" },
      { day: "Thu", menu: "Masoor Dal, Soyabean / Egg Bhurji, 4 Roti, Rice" },
      { day: "Fri", menu: "Rajma Masala / Chicken Curry, 4 Roti, Jeera Rice" }
    ]
  }
];

const DELIVERY_WINDOWS = {
  Breakfast: [
    { id: "b1", label: "8:00 – 8:30 AM", batchStudents: 11, tag: "Before 9 AM lectures" },
    { id: "b2", label: "8:30 – 9:00 AM", batchStudents: 7, tag: "Late morning batch" }
  ],
  Lunch: [
    { id: "l1", label: "12:30 – 1:00 PM", batchStudents: 14, tag: "Main lunch break batch" },
    { id: "l2", label: "1:00 – 1:30 PM", batchStudents: 9, tag: "Post-lab batch" }
  ],
  Dinner: [
    { id: "d1", label: "7:30 – 8:00 PM", batchStudents: 16, tag: "Main hostel dinner drop" },
    { id: "d2", label: "8:00 – 8:30 PM", batchStudents: 10, tag: "Evening library batch" }
  ]
};
