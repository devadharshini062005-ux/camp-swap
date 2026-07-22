import cron from "node-cron";
import Listing from "../models/Listing.js";

// Runs once every hour: any "active" listing whose expiresAt has passed gets
// moved to "archived" automatically. This is the "listings that expire" feature --
// sellers set a deadline when posting, and dead listings stop cluttering the board
// without anyone having to manually delete them.
export function startExpiryJob() {
  cron.schedule("0 * * * *", async () => {
    const result = await Listing.updateMany(
      { status: "active", expiresAt: { $lt: new Date() } },
      { $set: { status: "archived" } }
    );
    if (result.modifiedCount > 0) {
      console.log(`Auto-archived ${result.modifiedCount} expired listing(s)`);
    }
  });

  console.log("Listing auto-expiry job scheduled (runs hourly)");
}
