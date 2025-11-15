const mongoose = require("mongoose");

const brandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  keywords: [
    {
      type: String,
      trim: true,
    },
  ],
  competitors: [
    {
      type: String,
      trim: true,
    },
  ],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure case-insensitive uniqueness on `name` (prevents Shoen vs shoen)
brandSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

// Normalize name before saving (trim + lowercase)
brandSchema.pre("save", function (next) {
  if (this.name && typeof this.name === "string") {
    this.name = this.name.trim().toLowerCase();
  }
  next();
});

module.exports = mongoose.model("Brand", brandSchema);
