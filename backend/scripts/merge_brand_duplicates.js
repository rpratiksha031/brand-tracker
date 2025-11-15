/*
  merge_brand_duplicates.js

  Usage:
    node merge_brand_duplicates.js --name swiggy          # merge duplicates for normalized name 'swiggy'
    node merge_brand_duplicates.js --name swiggy --confirm # run without interactive prompt

  Behavior:
  - Finds all Brand documents where lowercase(trim(name)) === provided name
  - Keeps the oldest document (by createdAt) as canonical
  - Reassigns Mention.brandId and Alert.brandId from duplicate docs to the canonical brand
  - Deletes duplicate brand documents

  Warning: This is destructive. Review results before running with --confirm.
*/

const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config();

const Brand = require(path.join(__dirname, "..", "models", "Brand.js"));
const Mention = require(path.join(__dirname, "..", "models", "Mention.js"));
const Alert = require(path.join(__dirname, "..", "models", "Alert.js"));

const argv = process.argv.slice(2);
const nameArgIndex = argv.indexOf("--name");
const confirm = argv.includes("--confirm");

if (nameArgIndex === -1 || !argv[nameArgIndex + 1]) {
  console.error(
    "Usage: node merge_brand_duplicates.js --name <normalizedName> [--confirm]"
  );
  process.exit(1);
}

const normalizedName = argv[nameArgIndex + 1].trim().toLowerCase();

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error(
      "MONGODB_URI not found in environment (backend/.env or root .env)"
    );
    process.exit(1);
  }

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("Connected to MongoDB");

  // Find brands that normalize to the name (case-insensitive trim)
  const regex = new RegExp("^" + normalizedName + "$", "i");
  const brands = await Brand.find({ name: { $regex: regex } })
    .sort({ createdAt: 1 })
    .exec();

  if (!brands || brands.length <= 1) {
    console.log(
      `No duplicates found for normalized name '${normalizedName}'. Found ${
        brands.length || 0
      } document(s).`
    );
    await mongoose.disconnect();
    process.exit(0);
  }

  console.log(
    `Found ${brands.length} brand documents for '${normalizedName}':`
  );
  brands.forEach((b, idx) => {
    console.log(
      ` [${idx}] id=${b._id} name='${b.name}' createdAt=${b.createdAt}`
    );
  });

  const keep = brands[0];
  const toDelete = brands.slice(1).map((b) => b._id);

  console.log(
    `\nWill keep id=${keep._id} ('${keep.name}') and delete ${toDelete.length} other document(s).`
  );

  if (!confirm) {
    const proceed = await askYesNo(
      "Proceed with merging mentions/alerts and deleting duplicates? (yes/no): "
    );
    if (!proceed) {
      console.log("Aborting. No changes made.");
      await mongoose.disconnect();
      process.exit(0);
    }
  }

  try {
    // Reassign mentions
    const mentionRes = await Mention.updateMany(
      { brandId: { $in: toDelete } },
      { $set: { brandId: keep._id } }
    );
    console.log(
      `Reassigned ${
        mentionRes.modifiedCount || mentionRes.nModified || 0
      } mentions to brand ${keep._id}`
    );

    // Reassign alerts
    const alertRes = await Alert.updateMany(
      { brandId: { $in: toDelete } },
      { $set: { brandId: keep._id } }
    );
    console.log(
      `Reassigned ${
        alertRes.modifiedCount || alertRes.nModified || 0
      } alerts to brand ${keep._id}`
    );

    // Delete duplicate brand docs
    const delRes = await Brand.deleteMany({ _id: { $in: toDelete } });
    console.log(
      `Deleted ${
        delRes.deletedCount || delRes.n || 0
      } duplicate brand document(s).`
    );

    console.log("Merge complete.");
  } catch (err) {
    console.error("Error during merge:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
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
