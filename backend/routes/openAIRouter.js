const express = require("express");

const isAuthenticated = require("../middlewares/isAuthenticated");
const {
  openAIController,
  updateGeneratedContent,
} = require("../controllers/openAIController");
const checkApiRequestLimit = require("../middlewares/checkApiRequestLimit");

const openAIRouter = express.Router();

openAIRouter.post(
  "/generate",
  isAuthenticated,
  checkApiRequestLimit,
  openAIController
);

openAIRouter.put("/content/:id", isAuthenticated, updateGeneratedContent);

module.exports = openAIRouter;
