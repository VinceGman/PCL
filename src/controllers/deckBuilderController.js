// require utilized models
const deckBuilderModel = require("../models/deckBuilderModel");

class DeckBuilderController {
  async getCards(req, res) {
    const cards = await deckBuilderModel.getCards();
    const version = require('../../package.json').version;
    res.render("pages/cards", { cards: cards, version: version });
  }
}

module.exports = new DeckBuilderController();
