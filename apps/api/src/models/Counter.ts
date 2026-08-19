import mongoose, { Schema } from "mongoose";
const schema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});
export const Counter = mongoose.model("Counter", schema);
