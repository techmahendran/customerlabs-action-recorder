import mongoose from "mongoose";

const actionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      required: true,
      enum: [
        "On Click",
        "Form Submit",
        "On Change",
        "Form Change",
        "Page View",
        "Scroll",
      ],
    },

    selector: {
      type: String,
      default: "",
    },

    selectedElements: [
      {
        id: Number,
        selector: String,
        text: String,
      },
    ],

    pagePath: {
      type: String,
      default: "",
    },

    scrollPercentage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Action = mongoose.model("Action", actionSchema);

export default Action;
