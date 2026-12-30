const express = require("express");
const router = express.Router();
const deckBuilderController = require("../controllers/deckBuilderController");

router.get("/", deckBuilderController.getCards);

// Export router
module.exports = router;
