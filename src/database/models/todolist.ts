import { Schema, model, models } from "mongoose";

const todoListSchema = new Schema({
  title: {
    type: String,
    required: [true, "The title is required"],
  },
  state: {
    type: String,
    enum: ["pending", "inProgress", "done"],
    required: [true, "The state is required"],
    default: "pending",
  },
  startDate: {
    type: Date,
  },
  endDate: {
    type: Date,
  },
});

const Todolist = models.todolists || model("todolists", todoListSchema);

export default Todolist;
