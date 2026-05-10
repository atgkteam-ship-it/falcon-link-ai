import { db, usersTable, servicesTable, agentsTable, bookingsTable, reviewsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Clear existing data
  await db.execute(sql`TRUNCATE TABLE reviews, bookings, agents, services, users RESTART IDENTITY CASCADE`);

  // Users
  const [user1, user2] = await db.insert(usersTable).values([
    { email: "rahul@example.com", name: "Rahul Sharma", googleId: "google_rahul_001", role: "customer", picture: null },
    { email: "priya@example.com", name: "Priya Mehta", googleId: "google_priya_002", role: "customer", picture: null },
  ]).returning();

  console.log("Users seeded");

  // Services
  const services = await db.insert(servicesTable).values([
    {
      name: "PAN Card",
      nameHindi: "पैन कार्ड",
      description: "Apply for a new PAN card or make corrections to your existing PAN card with professional assistance.",
      category: "Identity",
      icon: "🪪",
      estimatedDays: 7,
      minPrice: 299,
      maxPrice: 599,
      requiredDocuments: ["Aadhaar Card", "Passport Size Photo", "Date of Birth Proof", "Address Proof"],
      isPopular: true,
      totalBookings: 12450,
    },
    {
      name: "Aadhaar Update",
      nameHindi: "आधार अपडेट",
      description: "Update your Aadhaar card details including mobile number, address, name, and biometrics.",
      category: "Identity",
      icon: "📋",
      estimatedDays: 5,
      minPrice: 199,
      maxPrice: 399,
      requiredDocuments: ["Existing Aadhaar Card", "Mobile Number", "Address Proof (for address update)"],
      isPopular: true,
      totalBookings: 9820,
    },
    {
      name: "Driving License",
      nameHindi: "ड्राइविंग लाइसेंस",
      description: "Apply for a new driving license or renew your existing one with doorstep document collection.",
      category: "License",
      icon: "🚗",
      estimatedDays: 14,
      minPrice: 499,
      maxPrice: 999,
      requiredDocuments: ["Aadhaar Card", "Age Proof", "Passport Photo", "Medical Certificate"],
      isPopular: true,
      totalBookings: 7340,
    },
    {
      name: "Birth Certificate",
      nameHindi: "जन्म प्रमाण पत्र",
      description: "Obtain or rectify a birth certificate for yourself or a family member from municipal authorities.",
      category: "Certificate",
      icon: "📄",
      estimatedDays: 10,
      minPrice: 249,
      maxPrice: 499,
      requiredDocuments: ["Hospital Records", "Parent Aadhaar Cards", "Marriage Certificate (if applicable)"],
      isPopular: false,
      totalBookings: 5120,
    },
    {
      name: "Income Certificate",
      nameHindi: "आय प्रमाण पत्र",
      description: "Get your income certificate issued from the revenue department for government schemes and subsidies.",
      category: "Certificate",
      icon: "💰",
      estimatedDays: 7,
      minPrice: 199,
      maxPrice: 399,
      requiredDocuments: ["Aadhaar Card", "Ration Card", "Self Declaration Form"],
      isPopular: false,
      totalBookings: 4300,
    },
    {
      name: "Passport",
      nameHindi: "पासपोर्ट",
      description: "Fresh passport application or renewal with complete documentation support and appointment booking.",
      category: "Identity",
      icon: "📕",
      estimatedDays: 30,
      minPrice: 799,
      maxPrice: 1499,
      requiredDocuments: ["Aadhaar Card", "PAN Card", "Birth Certificate", "Passport Photos (4)", "Address Proof"],
      isPopular: true,
      totalBookings: 6780,
    },
    {
      name: "GST Registration",
      nameHindi: "जीएसटी पंजीकरण",
      description: "Register your business for GST with complete filing support and compliance assistance.",
      category: "Tax",
      icon: "🏦",
      estimatedDays: 7,
      minPrice: 999,
      maxPrice: 1999,
      requiredDocuments: ["PAN Card", "Aadhaar Card", "Business Address Proof", "Bank Statement"],
      isPopular: true,
      totalBookings: 8900,
    },
    {
      name: "Caste Certificate",
      nameHindi: "जाति प्रमाण पत्र",
      description: "Apply for SC/ST/OBC caste certificate for government schemes, education reservations, and employment.",
      category: "Certificate",
      icon: "📜",
      estimatedDays: 15,
      minPrice: 299,
      maxPrice: 599,
      requiredDocuments: ["Aadhaar Card", "Ration Card", "Parent Caste Certificate"],
      isPopular: false,
      totalBookings: 3450,
    },
    {
      name: "Electricity Connection",
      nameHindi: "बिजली कनेक्शन",
      description: "Apply for new electricity connection or transfer ownership with complete paperwork assistance.",
      category: "Utility",
      icon: "⚡",
      estimatedDays: 21,
      minPrice: 599,
      maxPrice: 1299,
      requiredDocuments: ["Aadhaar Card", "Property Documents", "Passport Photo"],
      isPopular: false,
      totalBookings: 2100,
    },
    {
      name: "Voter ID Card",
      nameHindi: "मतदाता पहचान पत्र",
      description: "Apply for a new Voter ID card or make corrections to existing voter registration.",
      category: "Identity",
      icon: "🗳️",
      estimatedDays: 30,
      minPrice: 149,
      maxPrice: 299,
      requiredDocuments: ["Aadhaar Card", "Passport Photo", "Address Proof"],
      isPopular: false,
      totalBookings: 4560,
    },
  ]).returning();

  console.log(`${services.length} services seeded`);

  // Agents
  const [agent1, agent2, agent3, agent4, agent5] = await db.insert(agentsTable).values([
    {
      userId: user1.id,
      name: "Arjun Verma",
      picture: null,
      city: "Delhi",
      pincode: "110001",
      bio: "10+ years experience in government document processing across Delhi NCR. Aadhaar-verified and police-cleared. I handle everything from PAN cards to passport applications with a 98% success rate.",
      services: ["PAN Card", "Aadhaar Update", "Passport", "Voter ID Card"],
      rating: 4.9,
      totalReviews: 487,
      completedJobs: 1243,
      isVerified: true,
      offerHomeVisit: true,
      homeVisitPrice: 200,
      responseTimeMinutes: 15,
      verificationBadges: ["Aadhaar Verified", "Police Cleared", "Top Agent"],
      lat: 28.6139,
      lng: 77.2090,
    },
    {
      userId: user2.id,
      name: "Sunita Patel",
      picture: null,
      city: "Mumbai",
      pincode: "400001",
      bio: "Certified government services facilitator in Mumbai. Specialized in GST registration, business certificates, and income documents. Fast turnaround guaranteed.",
      services: ["GST Registration", "Income Certificate", "Birth Certificate", "Caste Certificate"],
      rating: 4.8,
      totalReviews: 312,
      completedJobs: 876,
      isVerified: true,
      offerHomeVisit: true,
      homeVisitPrice: 300,
      responseTimeMinutes: 20,
      verificationBadges: ["Aadhaar Verified", "GST Expert"],
      lat: 19.0760,
      lng: 72.8777,
    },
    {
      userId: user1.id,
      name: "Rajan Mishra",
      picture: null,
      city: "Bangalore",
      pincode: "560001",
      bio: "Former government clerk with 15 years of insider knowledge. I know exactly what documents are required and how to avoid rejection. Serving Bangalore for 8 years.",
      services: ["Driving License", "PAN Card", "Passport", "Aadhaar Update"],
      rating: 4.7,
      totalReviews: 256,
      completedJobs: 654,
      isVerified: true,
      offerHomeVisit: false,
      homeVisitPrice: null,
      responseTimeMinutes: 30,
      verificationBadges: ["Aadhaar Verified", "Former Govt Employee"],
      lat: 12.9716,
      lng: 77.5946,
    },
    {
      userId: user2.id,
      name: "Kavita Singh",
      picture: null,
      city: "Hyderabad",
      pincode: "500001",
      bio: "Trusted agent in Hyderabad for all state and central government services. Multilingual — Hindi, Telugu, English. Quick service with real-time updates.",
      services: ["Birth Certificate", "Income Certificate", "Caste Certificate", "Voter ID Card"],
      rating: 4.6,
      totalReviews: 189,
      completedJobs: 423,
      isVerified: true,
      offerHomeVisit: true,
      homeVisitPrice: 250,
      responseTimeMinutes: 25,
      verificationBadges: ["Aadhaar Verified"],
      lat: 17.3850,
      lng: 78.4867,
    },
    {
      userId: user1.id,
      name: "Manoj Gupta",
      picture: null,
      city: "Pune",
      pincode: "411001",
      bio: "Tech-savvy document specialist in Pune. I use digital tools to track your application status in real-time. Home visit available across Pune city.",
      services: ["PAN Card", "GST Registration", "Driving License", "Passport"],
      rating: 4.8,
      totalReviews: 143,
      completedJobs: 387,
      isVerified: true,
      offerHomeVisit: true,
      homeVisitPrice: 200,
      responseTimeMinutes: 20,
      verificationBadges: ["Aadhaar Verified", "Digital Expert"],
      lat: 18.5204,
      lng: 73.8567,
    },
  ]).returning();

  console.log("Agents seeded");

  // Bookings
  const [booking1, booking2] = await db.insert(bookingsTable).values([
    {
      userId: user1.id,
      agentId: agent1.id,
      serviceId: services[0].id,
      status: "completed",
      scheduledDate: "2025-05-01",
      scheduledTime: "10:00 AM",
      isHomeVisit: true,
      address: "A-24, Connaught Place, New Delhi",
      notes: "Please bring the original documents",
      totalPrice: 499,
    },
    {
      userId: user1.id,
      agentId: agent2.id,
      serviceId: services[6].id,
      status: "confirmed",
      scheduledDate: "2025-05-15",
      scheduledTime: "02:00 PM",
      isHomeVisit: false,
      address: null,
      notes: null,
      totalPrice: 999,
    },
    {
      userId: user2.id,
      agentId: agent3.id,
      serviceId: services[2].id,
      status: "pending",
      scheduledDate: "2025-05-20",
      scheduledTime: "11:00 AM",
      isHomeVisit: false,
      address: null,
      notes: "Need urgent processing",
      totalPrice: 499,
    },
  ]).returning();

  console.log("Bookings seeded");

  // Reviews
  await db.insert(reviewsTable).values([
    {
      agentId: agent1.id,
      bookingId: booking1.id,
      userId: user1.id,
      rating: 5,
      comment: "Excellent service! Arjun came home, collected all documents, and my PAN card was ready in 5 days. Highly recommended!",
    },
    {
      agentId: agent2.id,
      bookingId: booking2.id,
      userId: user1.id,
      rating: 5,
      comment: "Sunita is very professional and responsive. GST registration done without any hassle.",
    },
  ]);

  // Update agent ratings
  await db.execute(sql`
    UPDATE agents SET
      rating = 4.9, total_reviews = 488, completed_jobs = 1244
    WHERE id = ${agent1.id}
  `);

  console.log("Reviews seeded");
  console.log("Database seeded successfully!");
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
