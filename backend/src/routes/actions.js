import express from "express";
import Action from "../models/Action.js";

const router = express.Router();

// READ - Get all actions
router.get("/", async (req, res) => {
  try {
    const actions = await Action.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: actions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE - Save action
router.post("/", async (req, res) => {
  try {
    const action = await Action.create(req.body);

    res.status(201).json({
      success: true,
      data: action,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE - Edit action
router.put("/:id", async (req, res) => {
  try {
    const action = await Action.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!action) {
      return res.status(404).json({
        success: false,
        message: "Action not found",
      });
    }

    res.status(200).json({
      success: true,
      data: action,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE - Remove action
router.delete("/:id", async (req, res) => {
  try {
    const action = await Action.findByIdAndDelete(
      req.params.id
    );

    if (!action) {
      return res.status(404).json({
        success: false,
        message: "Action not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Action deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;