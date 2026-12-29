const csv = require("../libraries/csv");
const fs = require("fs");
const path = require("path");
const version = require('../../package.json').version;

class CardModel {
  constructor() {
    // Model creates a collection variable to use
    // this.collection = firestore.collection('cards');
  }

  // Interacts with Firestore database to get cards
  async getCards() {
    const keywords = await csv.fetchCSV(process.env.GOOGLE_SHEETS_KEYWORDS_CSV);

    let cards = await csv.fetchCSV(process.env.GOOGLE_SHEETS_CARDS_CSV);

    // const runeMap = {
    //   "{curse}": "c",
    //   "{shadow}": "s",
    //   "{celestia}": "w",
    //   "{avarice}": "a",
    //   "{mystic}": "y",
    //   "{frost}": "f",
    //   "{vitality}": "v",
    //   "{blight}": "b",
    //   "{divination}": "d",
    //   "{empyrean}": "e",
    //   "{blood}": "o",
    //   "{malice}": "m",
    //   "{mythic}": "t",
    //   "{aspect}": "p",
    //   "{storm}": "r",
    //   "{pixie}": "x",
    //   "{fractal}": "l",
    //   "{sunder}": "n",
    //   "{raqia}": "q",
    //   "{alchemy}": "h",
    //   "{neutral}": "z",
    //   "{prismatic}": "u",
    // };

    // function condenseRunes(str) {
    //   if (!str) return "";
    //   return str
    //     .match(/\{.*?\}/g)
    //     .map((r) => runeMap[r] || "")
    //     .join("");
    // }

    // // Map cards with single-letter keys
    // const condensedCards = cards.map(
    //   ({ rarity, type, name, cost, stats, text, identity }) => ({
    //     r: rarity,
    //     t: type,
    //     n: name,
    //     c: condenseRunes(cost),
    //     s: stats,
    //     x: text.replace(/\s+/g, " ").trim(),
    //     i: condenseRunes(identity),
    //   }),
    // );

    // const filePath = path.join(process.cwd(), "cardData.json");

    // fs.writeFile(
    //   filePath,
    //   JSON.stringify(condensedCards), // no spaces, minimal JSON
    //   { flag: "wx" },
    //   () => {},
    // );

    cards = cards
      .filter((card) =>
        fs.existsSync(path.join(process.cwd(), "Cards", `${card.id}.jpg`)),
      )
      .map((card) => {
        card.info = card.metadata;
        card.metadata += card.metadata ? "<br><br>" : "";

        if (
          ((card.type.includes("Creature") &&
            !card.type.includes("Titan") &&
            card.rarity.includes("Legendary")) ||
            card.text.includes("Commander")) &&
          !card.identity.includes("neutral")
        ) {
          card.info += `Commander`;
          card.metadata += `This may be used as your <b>Commander</b>.<br><br>`;
        }

        if(card.type.includes("Aura") || card.type.includes("Quest") || card.type.includes("Titan")) {
          card.metadata += `<b>Unique</b>: The effects of only one copy of this card are active at a time on a battlefield.<br><br>`;
        }

        if (card.text.toLowerCase().includes("counter")) {
          if (!card.text.toLowerCase().includes("spell")) {
            card.metadata += `<b>Counters</b>: When a permanent gains a specific counter, it will usually use them to track how many times something has happened. When a creature gets "+x/+x" counters, it means it adds that many stats.<br><br>`;
          } else {
            card.metadata += `<b>Counter</b>: You may target a spell that was casted and prevent it from casting.<br><br>`;
          }
        }

        if (card.type.includes("Treasure")) {
          card.metadata += `<b>Treasure</b>: This card type may only be added to your sideboard and can only be retrieved with special circumstances.<br><br>`;
        }

        if (card.type.includes("Rune")) {
          card.metadata += `<b>Rune</b>: Add this to your cards if your deck is using this rune in its identity.<br><br>`;
        }

        if (card.type.includes("Token")) {
          card.metadata += `<b>Token</b>: This card type is only needed in your deck if one of your cards generates a token.<br><br>`;
        }

        if (card.type.includes("Instant Spell")) {
          card.metadata += `<b>Instant Spell</b>: This is a spell that you may cast at anytime, even if it's not your turn as long as you're responding to something.<br><br>`;
        }

        if (card.type.includes("Titan")) {
          card.metadata += `<b>Titan</b>: This creature's tap abilities may only be used once until it enters the battlefield again.<br><br>`;
        }

        if (card.type.includes("Quest")) {
          card.metadata += `<b>Quest</b>: This card may begin the game as part of your command zone.<br><br>`;
        }

        if (card.type.includes("Weapon")) {
          try {
            card.metadata += `<b>Weapon</b>: This artifact has ${
              card.stats.split("/")[0]
            } attack and ${
              card.stats.split("/")[1]
            } durability counters. Weapons lose 1 durability counter when they attack and are sacrificed when they reach 0 durability counters.<br><br>`;
          } catch (err) {}
        }

        const text = (card.text || "").toLowerCase();

        let matchedKeywords = keywords
          .filter((kw) => text.includes(kw.keyword.toLowerCase()))
          .map((kw) => `<b>${kw.keyword}</b>: ${kw.description}`)
          .join("<br><br>");

        const relatedNames = card.related
          ? card.related
              .split("/")
              .map((id) => cards.find((c) => c.id == id))
              .filter(Boolean)
              .map((c) => c.name)
          : [];

        matchedKeywords += relatedNames.length
          ? `<br><br><b>Related Cards</b>: ${relatedNames.join(", ")}`
          : "";

        return {
          ...card,
          identity: card.identity
            .replace("{", "")
            .replaceAll("}", "")
            .split("{")
            .map((rune) => rune.charAt(0).toUpperCase() + rune.slice(1))
            .join("/"),
          id: +card.id,
          cmc: +card.cmc,
          copies: +card.copies,
          image: `https://pcl.cards/Cards/${card.id}.jpg?v=${version}`,
          metadata: card.metadata
            ? card.metadata + matchedKeywords
            : matchedKeywords,
        };
      })
      .sort((a, b) => {
        if (a.identity !== b.identity)
          return b.identity.localeCompare(a.identity);
        if (a.cmc !== b.cmc) return a.cmc - b.cmc;
        if (a.name !== b.name) return a.name.localeCompare(b.name);
      });

    return cards;
  }
}

module.exports = new CardModel();
