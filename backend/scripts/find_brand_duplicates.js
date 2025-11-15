/*
  find_brand_duplicates.js

  Usage:
    node find_brand_duplicates.js         # lists duplicate brand groups (case-insensitive)
    node find_brand_duplicates.js --fix   # attempts to dedupe by keeping the oldest document
    node find_brand_duplicates.js --fix --confirm  # perform deletions without extra prompts

  Notes:
  - The script connects using backend/.env (or root .env) for MONGODB_URI
  - It's cautious by default and only reports duplicates; pass --fix --confirm to actually delete duplicates
  - If duplicates exist in production, review the output first before running with --fix
*/

const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");

// Load backend .env then project .env fallback (same behavior as server)
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config();

const Brand = require(path.join(__dirname, "..", "models", "Brand.js"));

const argv = process.argv.slice(2);
const doFix = argv.includes("--fix");
const autoConfirm = argv.includes("--confirm");

async function main() {
  const mongoUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL;
  if (!mongoUri) {
    console.error(
      "No MongoDB URI found in environment. Set MONGODB_URI in backend/.env or root .env."
    );
    process.exit(1);
  }

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("Connected to MongoDB");

  // Aggregate by normalized name (trim + lowercase) to find duplicates
  const pipeline = [
    {
      $project: {
        name: 1,
        normalizedName: { $toLower: { $trim: { input: "$name" } } },
        createdAt: 1,
      },
    },
    {
      $group: {
        _id: "$normalizedName",
        count: { $sum: 1 },
        docs: {
          $push: { id: "$_id", name: "$name", createdAt: "$createdAt" },
        },
      },
    },
    { $match: { count: { $gt: 1 } } },
    { $sort: { count: -1 } },
  ];

  const results = await Brand.aggregate(pipeline).allowDiskUse(true).exec();

  if (!results || results.length === 0) {
    console.log("No duplicate brand names found (case-insensitive).");
    await mongoose.disconnect();
    process.exit(0);
  }

  console.log(`Found ${results.length} duplicate group(s):\n`);

  for (const group of results) {
    console.log(`Normalized name: ${group._id}  —  Count: ${group.count}`);
    // Sort docs by createdAt ascending (oldest first)
    group.docs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    group.docs.forEach((d, idx) => {
      console.log(
        `  [${idx === 0 ? "KEEP" : "DELETE"}] id=${d.id}  name=${
          d.name
        }  createdAt=${d.createdAt}`
      );
    });

    if (doFix) {
      const toDelete = group.docs
        .slice(1)
        .map((d) => mongoose.Types.ObjectId(d.id));
      if (toDelete.length === 0) continue;

      console.log(
        `\n  Ready to delete ${toDelete.length} doc(s) for normalized name '${group._id}'.`
      );

      if (!autoConfirm) {
        // prompt the user for confirmation
        // we cannot use prompt-sync as it's not guaranteed installed; use stdin
        const confirmed = await askYesNo(
          "  Confirm deletion of these documents? (yes/no): "
        );
        if (!confirmed) {
          console.log("  Skipping deletion for this group.");
          continue;
        }
      }

      // Perform deletion
      const res = await Brand.deleteMany({ _id: { $in: toDelete } });
      console.log(`  Deleted ${res.deletedCount} document(s).`);
    }

    console.log("\n---\n");
  }

  await mongoose.disconnect();
  console.log("Done.");
  process.exit(0);
}

function askYesNo(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");
    process.stdin.once("data", function (data) {
      const answer = data.toString().trim().toLowerCase();
      const yes = answer === "y" || answer === "yes";
      resolve(yes);
    });
  });
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
