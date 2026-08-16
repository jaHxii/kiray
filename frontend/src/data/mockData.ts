import { Listing } from '../types';

export const mockListings: Listing[] = [
  {
    id: "l1",
    title: "Modern Downtown Apartment",
    description: "Beautifully furnished apartment in the heart of downtown. This spacious 1-bedroom unit features high ceilings, hardwood floors, and large windows with city views.\n\nThe fully equipped kitchen includes stainless steel appliances and granite countertops. Building amenities include 24/7 security, a fitness center, and a rooftop terrace.",
    price: 120,
    location: "New York, NY",
    locationId: "new-york",
    category: "houses",
    rating: 4.8,
    reviews: 32,
    imageUrl: "https://images.pexels.com/photos/1643384/pexels-photo-1643384.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/1643384/pexels-photo-1643384.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2079249/pexels-photo-2079249.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2079234/pexels-photo-2079234.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "1 Bedroom",
      "1 Bathroom",
      "750 sq ft",
      "Air Conditioning",
      "Wi-Fi",
      "Kitchen",
      "Washer/Dryer",
      "Elevator"
    ],
    ownerName: "Jane Smith",
    ownerAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
    ownerSince: "2020",
    ownerId: "owner1",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l1-r1",
        userName: "Michael Brown",
        userAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
        date: "July 2023",
        rating: 5.0,
        comment: "Beautiful apartment and great location! Jane was very responsive and helpful."
      },
      {
        id: "l1-r2",
        userName: "Sarah Johnson",
        userAvatar: "https://randomuser.me/api/portraits/women/22.jpg",
        date: "June 2023",
        rating: 4.5,
        comment: "Clean and comfortable space. Enjoyed my stay here."
      },
      {
        id: "l1-r3",
        userName: "David Wilson",
        userAvatar: "https://randomuser.me/api/portraits/men/45.jpg",
        date: "May 2023",
        rating: 5.0,
        comment: "Excellent amenities and very convenient location. Would stay again!"
      }
    ]
  },
  {
    id: "l2",
    title: "Luxury SUV Rental",
    description: "Experience luxury and comfort with our premium SUV rental. This vehicle combines style, space, and performance for all your travel needs.\n\nFeatures include leather seats, advanced navigation system, premium sound system, and all the latest safety features. Perfect for family trips, business travel, or exploring the city in comfort.",
    price: 80,
    location: "Los Angeles, CA",
    locationId: "los-angeles",
    category: "vehicles",
    rating: 4.6,
    reviews: 24,
    imageUrl: "https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "Seats 7 passengers",
      "Automatic transmission",
      "All-wheel drive",
      "GPS Navigation",
      "Bluetooth connectivity",
      "Backup camera",
      "Leather interior",
      "Sunroof"
    ],
    ownerName: "Robert Johnson",
    ownerAvatar: "https://randomuser.me/api/portraits/men/67.jpg",
    ownerSince: "2019",
    ownerId: "owner2",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l2-r1",
        userName: "Jennifer Lopez",
        userAvatar: "https://randomuser.me/api/portraits/women/12.jpg",
        date: "August 2023",
        rating: 5.0,
        comment: "The SUV was in excellent condition and Robert was very accommodating with pickup and drop-off."
      },
      {
        id: "l2-r2",
        userName: "James Smith",
        userAvatar: "https://randomuser.me/api/portraits/men/36.jpg",
        date: "July 2023",
        rating: 4.0,
        comment: "Great vehicle, smooth ride. Only issue was a slight delay at pickup."
      },
      {
        id: "l2-r3",
        userName: "Emily Davis",
        userAvatar: "https://randomuser.me/api/portraits/women/26.jpg",
        date: "June 2023",
        rating: 5.0,
        comment: "Perfect vehicle for our family trip. Very clean and well-maintained."
      }
    ]
  },
  {
    id: "l3",
    title: "Professional DSLR Camera Kit",
    description: "High-end DSLR camera kit perfect for professional photography or special events. This comprehensive package includes everything you need for stunning photography.\n\nThe kit includes a professional-grade DSLR camera body, three premium lenses (wide-angle, standard, and telephoto), professional flash, tripod, extra batteries, and memory cards. All equipment is well-maintained and regularly serviced.",
    price: 40,
    location: "Chicago, IL",
    locationId: "chicago",
    category: "electronics",
    rating: 4.9,
    reviews: 19,
    imageUrl: "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/243757/pexels-photo-243757.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/733853/pexels-photo-733853.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "24.2MP Full-Frame Sensor",
      "4K Video Recording",
      "3 Professional Lenses",
      "External Flash",
      "Professional Tripod",
      "Extra Batteries",
      "64GB Memory Cards",
      "Carrying Case"
    ],
    ownerName: "Alex Chen",
    ownerAvatar: "https://randomuser.me/api/portraits/men/22.jpg",
    ownerSince: "2021",
    ownerId: "owner3",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l3-r1",
        userName: "Sophia Miller",
        userAvatar: "https://randomuser.me/api/portraits/women/65.jpg",
        date: "August 2023",
        rating: 5.0,
        comment: "Fantastic camera kit! Everything was in perfect condition and Alex provided great tips for my photoshoot."
      },
      {
        id: "l3-r2",
        userName: "Daniel Thompson",
        userAvatar: "https://randomuser.me/api/portraits/men/52.jpg",
        date: "July 2023",
        rating: 5.0,
        comment: "Professional quality equipment. The lenses are amazing and the photos turned out great."
      },
      {
        id: "l3-r3",
        userName: "Olivia Wilson",
        userAvatar: "https://randomuser.me/api/portraits/women/33.jpg",
        date: "June 2023",
        rating: 4.5,
        comment: "Very satisfied with this rental. The camera was easy to use and produced beautiful images."
      }
    ]
  },
  {
    id: "l4",
    title: "Cozy Beach House",
    description: "Escape to this charming beach house just steps from the ocean. This cozy retreat offers the perfect blend of comfort and coastal living.\n\nThe house features 2 bedrooms, a fully equipped kitchen, a spacious living area with ocean views, and a private deck perfect for enjoying sunsets. Just a short walk to restaurants, shops, and local attractions.",
    price: 180,
    location: "Miami, FL",
    locationId: "miami",
    category: "houses",
    rating: 4.7,
    reviews: 28,
    imageUrl: "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/259962/pexels-photo-259962.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2119713/pexels-photo-2119713.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "2 Bedrooms",
      "1.5 Bathrooms",
      "Ocean View",
      "Private Deck",
      "Fully Equipped Kitchen",
      "Air Conditioning",
      "Wi-Fi",
      "Beach Access"
    ],
    ownerName: "Maria Rodriguez",
    ownerAvatar: "https://randomuser.me/api/portraits/women/29.jpg",
    ownerSince: "2018",
    ownerId: "owner4",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l4-r1",
        userName: "Chris Evans",
        userAvatar: "https://randomuser.me/api/portraits/men/78.jpg",
        date: "September 2023",
        rating: 5.0,
        comment: "Amazing beach house! The views are incredible and Maria was a wonderful host."
      },
      {
        id: "l4-r2",
        userName: "Jessica Alba",
        userAvatar: "https://randomuser.me/api/portraits/women/55.jpg",
        date: "August 2023",
        rating: 4.5,
        comment: "Loved the location and the house was very comfortable. Would definitely come back."
      },
      {
        id: "l4-r3",
        userName: "Mark Ruffalo",
        userAvatar: "https://randomuser.me/api/portraits/men/82.jpg",
        date: "July 2023",
        rating: 4.0,
        comment: "Great place for a family vacation. The kids loved being so close to the beach."
      }
    ]
  },
  {
    id: "l5",
    title: "Mountain Bike - Pro Model",
    description: "High-performance mountain bike for trail adventures. This professional-grade mountain bike is perfect for experienced riders looking to tackle challenging terrain.\n\nFeatures include a lightweight carbon frame, full suspension, hydraulic disc brakes, and premium components. The bike is regularly maintained and tuned by professional mechanics to ensure optimal performance and safety.",
    price: 35,
    location: "Denver, CO",
    locationId: "denver",
    category: "vehicles",
    rating: 4.8,
    reviews: 22,
    imageUrl: "https://images.pexels.com/photos/100582/pexels-photo-100582.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/100582/pexels-photo-100582.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1595483/pexels-photo-1595483.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/5921267/pexels-photo-5921267.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/927414/pexels-photo-927414.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "Carbon Fiber Frame",
      "Full Suspension",
      "Hydraulic Disc Brakes",
      "27-Speed Drivetrain",
      "Tubeless-Ready Wheels",
      "Dropper Seatpost",
      "Size Options Available",
      "Helmet Included"
    ],
    ownerName: "Jason Park",
    ownerAvatar: "https://randomuser.me/api/portraits/men/78.jpg",
    ownerSince: "2020",
    ownerId: "owner2",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l5-r1",
        userName: "Laura Dern",
        userAvatar: "https://randomuser.me/api/portraits/women/88.jpg",
        date: "October 2023",
        rating: 5.0,
        comment: "The event space was perfect for our corporate event. John was very helpful throughout the planning process."
      },
      {
        id: "l5-r2",
        userName: "Tom Hanks",
        userAvatar: "https://randomuser.me/api/portraits/men/92.jpg",
        date: "September 2023",
        rating: 4.8,
        comment: "Excellent venue with great amenities. Our guests were very impressed."
      },
      {
        id: "l5-r3",
        userName: "Scarlett Johansson",
        userAvatar: "https://randomuser.me/api/portraits/women/77.jpg",
        date: "August 2023",
        rating: 4.5,
        comment: "Beautiful space and very versatile. We used it for a workshop and it worked out great."
      }
    ]
  },
  {
    id: "l6_dress",
    title: "Designer Cocktail Dress",
    description: "Elegant designer cocktail dress perfect for special occasions. This stunning dress features high-quality fabric, exquisite detailing, and a flattering silhouette.\n\nAvailable in multiple sizes, this dress is perfect for weddings, formal parties, galas, or any special event where you want to make a statement. Rental includes basic accessories and garment care instructions.",
    price: 25,
    location: "New York, NY",
    locationId: "new-york",
    category: "fashion",
    rating: 4.9,
    reviews: 31,
    imageUrl: "https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1375736/pexels-photo-1375736.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "Designer Brand",
      "Premium Fabric",
      "Available in Sizes 2-12",
      "Professional Cleaning Included",
      "Adjustable Fit Options",
      "Basic Accessories Included",
      "Styling Consultation Available",
      "Delivery & Pickup Options"
    ],
    ownerName: "Olivia Taylor",
    ownerAvatar: "https://randomuser.me/api/portraits/women/17.jpg",
    ownerSince: "2019",
    ownerId: "owner5",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l6_dress-r1",
        userName: "Jessica Martinez",
        userAvatar: "https://randomuser.me/api/portraits/women/28.jpg",
        date: "August 2023",
        rating: 5.0,
        comment: "The dress was absolutely perfect for my event! Olivia was so helpful with sizing and accessories."
      },
      {
        id: "l6_dress-r2",
        userName: "Rachel Brown",
        userAvatar: "https://randomuser.me/api/portraits/women/62.jpg",
        date: "July 2023",
        rating: 5.0,
        comment: "Gorgeous dress and in perfect condition. Received many compliments!"
      },
      {
        id: "l6_dress-r3",
        userName: "Michelle Wilson",
        userAvatar: "https://randomuser.me/api/portraits/women/49.jpg",
        date: "June 2023",
        rating: 4.5,
        comment: "Beautiful dress and great service. The styling consultation was very helpful."
      }
    ]
  },
  {
    id: "l6_mixer",
    title: "Commercial Cement Mixer",
    description: "Heavy-duty commercial cement mixer for construction projects. This professional-grade mixer is ideal for medium to large construction jobs, renovations, or DIY projects.\n\nFeatures a powerful motor, large capacity drum, and durable construction. Easy to transport and operate, this mixer will help you complete your concrete work efficiently and with professional results.",
    price: 60,
    location: "Chicago, IL",
    locationId: "chicago",
    category: "tools",
    rating: 4.6,
    reviews: 18,
    imageUrl: "https://images.pexels.com/photos/2339722/pexels-photo-2339722.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/2339722/pexels-photo-2339722.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2978016/pexels-photo-2978016.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2219024/pexels-photo-2219024.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "9 Cubic Foot Capacity",
      "Heavy-Duty Electric Motor",
      "Portable Design with Wheels",
      "Easy Drum Tilt Control",
      "Mixing Paddles Included",
      "Safety Guard",
      "Delivery & Pickup Available",
      "Operating Instructions Provided"
    ],
    ownerName: "Mike Johnson",
    ownerAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
    ownerSince: "2018",
    ownerId: "owner6",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l6_mixer-r1",
        userName: "Dwayne Johnson",
        userAvatar: "https://randomuser.me/api/portraits/men/28.jpg",
        date: "December 2023",
        rating: 5.0,
        comment: "This cement mixer was a beast! Handled our large project with no issues. David was great to work with."
      },
      {
        id: "l6_mixer-r2",
        userName: "Gal Gadot",
        userAvatar: "https://randomuser.me/api/portraits/women/38.jpg",
        date: "November 2023",
        rating: 4.5,
        comment: "Reliable mixer and good price. Made our DIY patio project much easier."
      },
      {
        id: "l6_mixer-r3",
        userName: "Chris Pratt",
        userAvatar: "https://randomuser.me/api/portraits/men/48.jpg",
        date: "October 2023",
        rating: 4.8,
        comment: "Excellent equipment, very powerful and easy to operate. Highly recommend."
      }
    ]
  },
  {
    id: "l7",
    title: "Gaming Laptop - High Performance",
    description: "Top-of-the-line gaming laptop for competitive gaming or graphic-intensive work. This powerful machine features the latest hardware to handle any game or creative application with ease.\n\nEquipped with a high-end processor, dedicated graphics card, high-refresh-rate display, and customizable RGB keyboard. Perfect for gaming events, tournaments, travel, or trying before you buy.",
    price: 50,
    location: "San Francisco, CA",
    locationId: "san-francisco",
    category: "electronics",
    rating: 4.8,
    reviews: 25,
    imageUrl: "https://images.pexels.com/photos/1038916/pexels-photo-1038916.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    images: [
      "https://images.pexels.com/photos/1038916/pexels-photo-1038916.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/777001/pexels-photo-777001.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/109371/pexels-photo-109371.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    ],
    features: [
      "Latest Gen Intel i9 Processor",
      "NVIDIA RTX 3080 Graphics",
      "32GB RAM",
      "1TB SSD",
      "17.3\" 240Hz Display",
      "RGB Mechanical Keyboard",
      "Advanced Cooling System",
      "Gaming Mouse Included"
    ],
    ownerName: "Kevin Zhang",
    ownerAvatar: "https://randomuser.me/api/portraits/men/92.jpg",
    ownerSince: "2021",
    ownerId: "owner7",
    status: "ACTIVE",
    reviewsList: [
      {
        id: "l7-r1",
        userName: "Keanu Reeves",
        userAvatar: "https://randomuser.me/api/portraits/men/39.jpg",
        date: "January 2024",
        rating: 5.0,
        comment: "Incredible gaming laptop! Ran all the latest games smoothly. Sarah was very helpful with setup."
      },
      {
        id: "l7-r2",
        userName: "Margot Robbie",
        userAvatar: "https://randomuser.me/api/portraits/women/49.jpg",
        date: "December 2023",
        rating: 4.9,
        comment: "Amazing performance and stunning display. Perfect for my design work on the go."
      },
      {
        id: "l7-r3",
        userName: "Idris Elba",
        userAvatar: "https://randomuser.me/api/portraits/men/59.jpg",
        date: "November 2023",
        rating: 4.7,
        comment: "Very powerful laptop, great for gaming and video editing. Highly recommend."
      }
    ]
  }
];