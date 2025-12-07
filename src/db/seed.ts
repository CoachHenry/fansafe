import { db } from "./index";
import { users, sellerReputations } from "./schema";

async function seed() {
  console.log("Seeding database...");

  try {
    // Insert test user (ignore if already exists)
    const [user] = await db
      .insert(users)
      .values({
        username: "testuser",
        email: "test@example.com",
        language: "en",
      })
      .onConflictDoNothing()
      .returning();

    console.log(`Created test user: ${user.username} (ID: ${user.id})`);

    // Insert seller reputation for the user
    await db.insert(sellerReputations).values({
      userId: user.id,
      totalSales: 15,
      successfulTransactions: 12,
      fraudReports: 0,
      averageRating: 45, // 4.5 * 10
      trustScore: 85,
      isVerified: true,
    });

    console.log("Created seller reputation");

    console.log("✓ Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
