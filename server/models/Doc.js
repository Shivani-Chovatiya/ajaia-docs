import mongoose from "mongoose";

const docSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 120 },
    content: { type: String, default: "" },
    owner: { type: String, required: true },
    sharedWith: [String],
  },
  { timestamps: true },
);

export const Doc = mongoose.model("Doc", docSchema);
