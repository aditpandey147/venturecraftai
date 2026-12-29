const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["document", "design"],
      required: true,
    },

    content: {
      type: String,
      default: "",
    },

    imageUrl: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const businessKitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
    },

    category: String,
    country: String,
    audience: String,
    experience: String,
    model: String,
    language: String,
    style: String,

    colors: [String],

    resources: [String],

    notes: String,

    assets: {
      type: [assetSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

businessKitSchema.index({
  userId: 1,
  createdAt: -1,
});

module.exports = mongoose.model("BusinessKit", businessKitSchema);
