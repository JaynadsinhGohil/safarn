export const MOCK_DESTINATIONS = [
  {
    id: "dest-1",
    name: "Kyoto",
    country: "Japan",
    coordinates: "35.0116° N, 135.7681° E",
    duration: "6 Days",
    budgetHint: "₹1,45,000",
    highlight: "Arashiyama Bamboo & Gion Lanterns",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1000&auto=format&fit=crop",
    tags: ["Culture", "Nature"]
  },
  {
    id: "dest-2",
    name: "Santorini",
    country: "Greece",
    coordinates: "36.3932° N, 25.4615° E",
    duration: "5 Days",
    budgetHint: "₹1,75,000",
    highlight: "Oia Caldera Sunset & Cliffside Villas",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?q=80&w=1000&auto=format&fit=crop",
    tags: ["Romance", "Beach"]
  },
  {
    id: "dest-3",
    name: "Banff",
    country: "Canada",
    coordinates: "51.1784° N, 115.5708° W",
    duration: "7 Days",
    budgetHint: "₹2,10,000",
    highlight: "Moraine Lake & Icefields Parkway",
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1000&auto=format&fit=crop",
    tags: ["Adventure", "Mountains"]
  }
];

export const MOCK_ITINERARIES = [
  {
    id: "itin-1",
    title: "Classic Japan: Golden Route",
    duration: "14 Days",
    startingPrice: 185000,
    currency: "INR",
    type: "Culture & History",
    coordinates: "35.6762° N, 139.6503° E",
    stops: ["Tokyo", "Hakone", "Kyoto", "Osaka"],
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop",
    rating: 4.9,
    reviews: 128
  },
  {
    id: "itin-2",
    title: "Alpine Wonders of Switzerland",
    duration: "10 Days",
    startingPrice: 215000,
    currency: "INR",
    type: "Scenic Drives & Trains",
    coordinates: "46.0207° N, 7.7491° E",
    stops: ["Zurich", "Lucerne", "Zermatt", "St. Moritz"],
    image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=80&w=800&auto=format&fit=crop",
    rating: 4.8,
    reviews: 94
  },
  {
    id: "itin-3",
    title: "Bali: Island of the Gods",
    duration: "7 Days",
    startingPrice: 85000,
    currency: "INR",
    type: "Relaxation & Wellness",
    coordinates: "8.4095° S, 115.1889° E",
    stops: ["Ubud", "Sidemen", "Uluwatu"],
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=800&auto=format&fit=crop",
    rating: 4.7,
    reviews: 215
  }
];

export const MOCK_TESTIMONIALS = [
  {
    id: "test-1",
    name: "Priya Sharma",
    avatar: "https://i.pravatar.cc/150?u=priya",
    role: "Adventure Enthusiast",
    tripTag: "New Zealand • 14 Days",
    quote: "Safarn helped me plan the perfect 2-week trip to New Zealand. The budget breakdown and day-by-day routing were flawlessly integrated."
  },
  {
    id: "test-2",
    name: "Rahul Verma",
    avatar: "https://i.pravatar.cc/150?u=rahul",
    role: "Family Traveler",
    tripTag: "Swiss Alps • 10 Days",
    quote: "Planning a trip for a family of four used to be a nightmare of spreadsheets. This app visually mapped our Europe trip in minutes."
  },
  {
    id: "test-3",
    name: "Aisha Patel",
    avatar: "https://i.pravatar.cc/150?u=aisha",
    role: "Solo Backpacker",
    tripTag: "Kyoto & Nara • 9 Days",
    quote: "The best part is how it feels like a premium concierge service rather than just a booking site. Incredibly elegant and easy to use."
  }
];
