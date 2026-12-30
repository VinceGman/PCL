const deck = [];
const cards = [...window.cards];
let totalRunes = 0;
let totalTokens = 0;
let totalDeck = 0;
let totalSideboard = 0;
let totalSideboardSlots = 0;
let totalCreatures = 0;
let totalDraw = 0;
let totalSpells = 0;
let totalSorceries = 0;
let totalInstants = 0;
let totalAuras = 0;
let totalEnchantments = 0;
let totalQuests = 0;
let totalArtifacts = 0;
let totalWeapons = 0;
let costAvg = 0;
let cost0 = 0;
let cost1 = 0;
let cost2 = 0;
let cost3 = 0;
let cost4 = 0;
let cost5 = 0;
let cost6 = 0;
let cost7 = 0;
let cost8 = 0;
let cost9 = 0;
let cost10plus = 0;

// console.log(cards);

document.body.classList.add("darkmode");

// DONE
function addCard(source, id, maxCount) {
  const card = cards.find((c) => c.id == id);
  if (!card) return;
  if (card.type === "Rune" || card.type.includes("Token")) source = "extra";
  if (card.type === "Quest") source = "commander";
  if (card.type === "Treasure Artifact") source = "sideboard";

  const deckCard = deck.find((c) => c.id == id && c.source == source);
  const totalDeckCopies = deck
    .filter((c) => c.id == id && (c.source != 'extra' || c.type == 'Rune' || c.type.includes('Token')))
    .reduce((sum, c) => sum + (c.deckCopies ?? 0), 0);

  let countToAdd = 1;
  const totalCopiesAtSource = deckCard?.deckCopies ?? 0;

  if (source === "commander" && (card.rarity !== "Legendary" || (!card.type.includes("Creature") && !card.type.includes("Quest")))) return;

  if (source !== "extra" && totalDeckCopies >= card.copies) return;

  if (maxCount && (source === "list" || card.type === "Rune")) {
    countToAdd = card.copies - totalDeckCopies;
  } else if (totalCopiesAtSource >= 1 && source !== "list" && card.type !== "Rune") {
    return;
  }

  if (!deckCard) {
    deck.push({ ...card, deckCopies: countToAdd, source: source });
  } else {
    deckCard.deckCopies += countToAdd;
  }

  deck.sort((a, b) => {
    if (a.identity !== b.identity) return b.identity.localeCompare(a.identity);
    if (a.cmc !== b.cmc) return a.cmc - b.cmc;
    if (a.name !== b.name) return a.name.localeCompare(b.name);
  });

  if (id == 644 && source == "commander") {
    for(const curr_card of cards) {
      if (curr_card.rarity === "Legendary" && curr_card.type != "Quest" && !curr_card.type.includes("Token") && curr_card.copies === 1) {
        curr_card.copies = 2;
        updateSelection(curr_card.id);
      }
    }
  }

  updateSelection(id);
  updateCardCounts();

  renderDeckList();
  renderDeckListPeripherals();
  // filterCardListCards();

  const target = document.querySelector(`.decklistCard[data-id="${id}"]`);
  if (target) {
    target.scrollIntoView({ behavior: "auto", block: "nearest" });
  }

  flashCardAnimation(`[data-id="${String(id)}"]`);
  flashCardAnimation(`.decklistCard[data-id="${id}"]`);

  if (card.related != "") {
    const relatedCards = card.related.split("/");
    for (let relatedCard of relatedCards) {
      const fabled = cards.find((c) => c.id == relatedCard).status == "fabled";
      addCard(fabled ? "list" : "extra", relatedCard, fabled);
    }
  }
}

// DONE
function removeCard(source, id, maxCount) {
  const index = deck.findIndex(
    (card) => card.id == id && card.source == source,
  );
  if (index == -1) return;
  const card = deck.find((card) => card.id == id && card.source == source);
  if (!card) return;

  let removed = false;
  if (card.deckCopies <= 1 || maxCount) {
    deck.splice(index, 1);
    removed = true;
  } else {
    card.deckCopies -= 1;
  }

  if (id == 644 && source == "commander") {
    for (const curr_card of cards) {
      if (curr_card.rarity === "Legendary" && curr_card.copies === 2) {
        curr_card.copies = 1;

        const deckCards = deck.filter(card => card.id === curr_card.id)
        const totalDeckCopies = deck
          .filter((c) => c.id == curr_card.id && (c.source != 'extra' || c.type == 'Rune' || c.type.includes('Token')))
          .reduce((sum, c) => sum + (c.deckCopies ?? 0), 0);

        if (totalDeckCopies > 1) removeCard(deckCards[deckCards.length-1].source, curr_card.id);

        updateSelection(curr_card.id);
      }
    }
  }

  updateSelection(id);
  updateCardCounts();

  renderDeckList();
  renderDeckListPeripherals();

  const target = document.querySelector(`[data-id="${String(id)}"]`);
  if (target) {
    target.scrollIntoView({ behavior: "auto", block: "nearest" });
  }

  flashCardAnimation(`[data-id="${String(id)}"]`);
  flashCardAnimation(`.decklistCard[data-id="${id}"]`);

  if (card.status == 'fabled') {
    const parentCards = cards.filter(c => c.related.includes(card.id));

    for (const parent of parentCards) {
      removeCard("list", parent.id, true);
    }
  }
  else if (removed && card.related != "") {
    const relatedCards = card.related.split("/");
    for (let relatedCard of relatedCards) {
      const fabled = cards.find(c => c.id == relatedCard).status == 'fabled';
      if (deck.filter((c) => c.related.includes(relatedCard)).length == 0) {
        removeCard(fabled ? "list" : "extra", relatedCard, true);
      }
    }
  }
}

// DONE
document.querySelector(".copy-code-btn").addEventListener("click", () => {
  const deckCode = document.getElementById("deckCode");
  deckCode.select();
  document.execCommand("copy");
  deckCode.classList.add("flash");
  setTimeout(() => deckCode.classList.remove("flash"), 500);
  deckCode.setSelectionRange(0, 0);
  deckCode.blur();
  setTimeout(() => {
    deckCode.scrollLeft = deckCode.scrollWidth;
  }, 0);
});

// DONE
document.querySelector(".enter-code-btn").addEventListener("click", () => {
  loadDeckList();
  // filterCardListCards();
  renderDeckList();
  renderDeckPanel();
});

// DONE
document.querySelector(".autofill-pandoras-deck").addEventListener("click", () => {
  deck.length = 0;

  for (const card of cards) {
    if (card.type.includes("Spell") && !card.type.includes("Quest") && card.related == '') {
      addCard("list", card.id);
    }
  }
});

// DONE
let theme = 0;
document.querySelector(".theme-toggle").addEventListener("click", (event) => {
  document.body.classList.remove("lightmode", "graymode");

  theme = (theme + 1) % 3;

  if (theme === 1) document.body.classList.add("graymode");
  if (theme === 2) document.body.classList.add("lightmode");

  event.currentTarget.textContent = ["Gray Mode", "Light Mode", "Dark Mode"][theme];
});

// DONE
document.querySelector(".filter-btn").addEventListener("click", (e) => {
  e.preventDefault();

  filterCardListCards();

  setTimeout(() => {
    const cardList = document.getElementById("card-list-panel");
    cardList.scrollTo({ top: 0, behavior: "smooth" });
  }, 0);
});

document.querySelector(".delete-deck-btn").addEventListener("click", () => {
  deck.length = 0;
  updateCardCounts();

  const deckCode = document.getElementById("deckCode");
  deckCode.value = "";

  filterCardListCards();

  renderDeckList();
  renderDeckPanel();
});

// DONE
document.querySelector(".import-deck-btn").addEventListener("click", (e) => {
  e.preventDefault();

  const sourceOrder = ["commander", "sideboard", "extra", "list"];

  deck.sort((a, b) => {
    return sourceOrder.indexOf(a.source) - sourceOrder.indexOf(b.source);
  });
  
  const import_code = {
    version: window.version,
    deck: deck.map((card) => ({
      id: card.id,
      name: card.name,
      type: card.type,
      rarity: card.rarity,
      copies: card.deckCopies,
    }))
  };


  navigator.clipboard
    .writeText(JSON.stringify(import_code))
    .then(() => {
      // console.log("Copied to clipboard!");
      // console.log(import_code);
    })
    .catch((err) => {
      console.error("Failed to copy: ", err);
    });
});

// DONE
function renderCardList(filteredCards) {
  const cardList = document.getElementById("card-list-panel");
  cardList.innerHTML = filteredCards
    .map((card) => {
      const totalDeckCopies = deck
        .filter((c) => c.id == card.id && (c.source != 'extra' || c.type == 'Rune' || c.type.includes('Token')))
        .reduce((sum, c) => sum + (c.deckCopies ?? 0), 0);
      const disabled = totalDeckCopies >= card.copies ? "disabled" : "";
      return `
        <div class="card ${disabled}" draggable="true" data-id="${card.id}">
          <img src="${card.image}" loading="lazy" decoding="async" />
        </div>
      `;
    })
    .join("");

  setCardListCardEvents();
}

function renderDeckList() {
  const deckCommander = document.getElementById("deck-commander-panel");
  deckCommander.innerHTML = '<span>Commander</span>\n' + deck
    .filter((c) => c.source == "commander")
    .map(
      (card) => `
    <div class="decklistCard" draggable="true" data-id="${card.id}" data-source="${card.source}" style="background-image: url('${card.image}');">
    <div id="rarity" style="background-image: url('${card.image}');"></div>
    </div>
    <div id="cardCount">${card.deckCopies}</div>
    `,
    )
    .join("");

  const deckList = document.getElementById("deck-list-panel");
  deckList.innerHTML = '<span>Deck</span>\n' + deck
    .filter((c) => !c.hasOwnProperty("source") || c.source == "list")
    .map(
      (card) => `
    <div class="decklistCard" draggable="true" data-id="${card.id}" data-source="${card.source}" style="background-image: url('${card.image}');">
    <div id="rarity" style="background-image: url('${card.image}');"></div>
    </div>
    <div id="cardCount">${card.deckCopies}</div>
    `,
    )
    .join("");

  const deckSideboard = document.getElementById("deck-sideboard-panel");
  deckSideboard.innerHTML = '<span>Sideboard</span>\n' + deck
    .filter((c) => c.source == "sideboard")
    .map(
      (card) => `
    <div class="decklistCard" draggable="true" data-id="${card.id}" data-source="${card.source}" style="background-image: url('${card.image}');">
    <div id="rarity" style="background-image: url('${card.image}');"></div>
    </div>
    <div id="cardCount">${card.deckCopies}</div>
    `,
    )
    .join("");

  const deckExtra = document.getElementById("deck-extra-panel");
  deckExtra.innerHTML = '<span>Extra</span>\n' + deck
    .filter((c) => c.source == "extra")
    .map(
      (card) => `
    <div class="decklistCard" draggable="true" data-id="${card.id}" data-source="${card.source}" style="background-image: url('${card.image}');">
    <div id="rarity" style="background-image: url('${card.image}');"></div>
    </div>
    <div id="cardCount">${card.deckCopies}</div>
    `,
    )
    .join("");

  setDeckListCardsClickable();
  setDeckListCardsDraggable();
}

// // DONE
// function renderDeckList() {
//   const deckList = document.getElementById("deck-list-panel");
//   deckList.innerHTML = deck
//     .map(
//       (card) => `
//       <div class="decklistCard" data-id="${card.id}">
//         <img src="${card.image}" />
//       </div>
// 	  <div id="cardCount">${card.deckCopies}</div>
// 	  `
//     )
//     .join("");

//   setDeckListCardsClickable();
// }

// DONE
document.addEventListener("DOMContentLoaded", () => {
  filterCardListCards();

  const deckCode = document.getElementById("deckCode").value;
  if (deckCode) {
    loadDeckList();
    renderDeckList();
  }

  renderDeckListPeripherals();
});

// DONE
function setCardListCardsDraggable() {
  document.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".card");
    if (card) {
      e.dataTransfer.setData("id", card.dataset.id);
    }
  });

  const deckCommander = document.getElementById("deck-commander-panel");
  deckCommander.addEventListener("dragover", (e) => e.preventDefault());

  deckCommander.addEventListener("drop", (e) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("id");
    addCard("commander", id, true);
  });

  const deckList = document.getElementById("deck-list-panel");
  deckList.addEventListener("dragover", (e) => e.preventDefault());

  deckList.addEventListener("drop", (e) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("id");
    addCard("list", id, true);
  });

  const deckSideboard = document.getElementById("deck-sideboard-panel");
  deckSideboard.addEventListener("dragover", (e) => e.preventDefault());

  deckSideboard.addEventListener("drop", (e) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("id");
    addCard("sideboard", id, true);
  });

  const deckExtra = document.getElementById("deck-extra-panel");
  deckExtra.addEventListener("dragover", (e) => e.preventDefault());

  deckExtra.addEventListener("drop", (e) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("id");
    addCard("extra", id, true);
  });
}

function setDeckListCardsDraggable() {
  document.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".decklistCard");
    if (card) {
      e.dataTransfer.setData("id", card.dataset.id);
      e.dataTransfer.setData("source", card.dataset.source);
    }
  });

  const cardList = document.getElementById("card-list-panel");
  cardList.addEventListener("dragover", (e) => e.preventDefault());

  cardList.addEventListener("drop", (e) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("id");
    const source = e.dataTransfer.getData("source");
    removeCard(source, id, true);
  });
}

// DONE
function setDeckListCardsClickable() {
  const deckCommander = document.getElementById("deck-commander-panel");
  deckCommander.querySelectorAll(".decklistCard").forEach((div) => {
    div.addEventListener("click", (e) => {
      const container = e.target.closest(".decklistCard");
      if (!container) return;

      // const infoBox = document.getElementById("card-info");
      // if (infoBox.style.display == "block") return;

      const id = container.dataset.id;
      const source = container.dataset.source;
      removeCard(source, id);
    });

    div.addEventListener("mouseleave", () => {
      const infoBox = document.getElementById("card-info");
      infoBox.style.left = `1vw`;
      infoBox.style.top = `1vw`;
      infoBox.innerHTML = "";
      infoBox.style.display = "none";
    });

    div.addEventListener("mouseenter", (e) => {
      const infoBox = document.getElementById("card-info");

      const container = e.target.closest(".decklistCard");
      if (!container) return;

      const id = container.dataset.id;
      const card = cards.find((c) => c.id == id);

      infoBox.innerHTML = `
    <div class="popUpCard">
      <img src="${card.image}"/>
    </div>
    <div class="popUpDetails">
      <strong>${card.name}</strong><br/>
      <b>Cost</b>: ${card.cmc}<br/>
      <b>Identity</b>: ${card.identity}<br/>
      ${card.metadata ? "<br>" + card.metadata + "<br/>" : ""}
    </div>
  `;

      infoBox.style.left = `${Math.min(
        Math.max(e.pageX - infoBox.offsetWidth / 2, window.innerWidth * 0.05),
        window.innerWidth * 0.83 - infoBox.offsetWidth,
      )}px`;
      infoBox.style.top = `${Math.max(
        Math.min(
          e.pageY - infoBox.offsetHeight / 2,
          window.innerHeight * 0.985 - infoBox.offsetHeight,
        ),
        window.innerHeight * 0.175,
      )}px`;
      infoBox.style.display = "block";
    });
  });

  const deckList = document.getElementById("deck-list-panel");
  deckList.querySelectorAll(".decklistCard").forEach((div) => {
    div.addEventListener("click", (e) => {
      const container = e.target.closest(".decklistCard");
      if (!container) return;

      // const infoBox = document.getElementById("card-info");
      // if (infoBox.style.display == "block") return;

      const id = container.dataset.id;
      const source = container.dataset.source;
      removeCard(source, id);
    });

    div.addEventListener("mouseleave", () => {
      const infoBox = document.getElementById("card-info");
      infoBox.style.left = `1vw`;
      infoBox.style.top = `1vw`;
      infoBox.innerHTML = "";
      infoBox.style.display = "none";
    });

    div.addEventListener("mouseenter", (e) => {
      const infoBox = document.getElementById("card-info");

      const container = e.target.closest(".decklistCard");
      if (!container) return;

      const id = container.dataset.id;
      const card = cards.find((c) => c.id == id);

      infoBox.innerHTML = `
    <div class="popUpCard">
      <img src="${card.image}"/>
    </div>
    <div class="popUpDetails">
      <strong>${card.name}</strong><br/>
      <b>Cost</b>: ${card.cmc}<br/>
      <b>Identity</b>: ${card.identity}<br/>
      ${card.metadata ? "<br>" + card.metadata + "<br/>" : ""}
    </div>
  `;

      infoBox.style.left = `${Math.min(
        Math.max(e.pageX - infoBox.offsetWidth / 2, window.innerWidth * 0.05),
        window.innerWidth * 0.83 - infoBox.offsetWidth,
      )}px`;
      infoBox.style.top = `${Math.max(
        Math.min(
          e.pageY - infoBox.offsetHeight / 2,
          window.innerHeight * 0.985 - infoBox.offsetHeight,
        ),
        window.innerHeight * 0.175,
      )}px`;
      infoBox.style.display = "block";
    });
  });

  const deckSideboard = document.getElementById("deck-sideboard-panel");
  deckSideboard.querySelectorAll(".decklistCard").forEach((div) => {
    div.addEventListener("click", (e) => {
      const container = e.target.closest(".decklistCard");
      if (!container) return;

      // const infoBox = document.getElementById("card-info");
      // if (infoBox.style.display == "block") return;

      const id = container.dataset.id;
      const source = container.dataset.source;
      removeCard(source, id);
    });

    div.addEventListener("mouseleave", () => {
      const infoBox = document.getElementById("card-info");
      infoBox.style.left = `1vw`;
      infoBox.style.top = `1vw`;
      infoBox.innerHTML = "";
      infoBox.style.display = "none";
    });

    div.addEventListener("mouseenter", (e) => {
      const infoBox = document.getElementById("card-info");

      const container = e.target.closest(".decklistCard");
      if (!container) return;

      const id = container.dataset.id;
      const card = cards.find((c) => c.id == id);

      infoBox.innerHTML = `
    <div class="popUpCard">
      <img src="${card.image}"/>
    </div>
    <div class="popUpDetails">
      <strong>${card.name}</strong><br/>
      <b>Cost</b>: ${card.cmc}<br/>
      <b>Identity</b>: ${card.identity}<br/>
      ${card.metadata ? "<br>" + card.metadata + "<br/>" : ""}
    </div>
  `;

      infoBox.style.left = `${Math.min(
        Math.max(e.pageX - infoBox.offsetWidth / 2, window.innerWidth * 0.05),
        window.innerWidth * 0.83 - infoBox.offsetWidth,
      )}px`;
      infoBox.style.top = `${Math.max(
        Math.min(
          e.pageY - infoBox.offsetHeight / 2,
          window.innerHeight * 0.985 - infoBox.offsetHeight,
        ),
        window.innerHeight * 0.175,
      )}px`;
      infoBox.style.display = "block";
    });
  });

  const deckExtra = document.getElementById("deck-extra-panel");
  deckExtra.querySelectorAll(".decklistCard").forEach((div) => {
    div.addEventListener("click", (e) => {
      const container = e.target.closest(".decklistCard");
      if (!container) return;

      // const infoBox = document.getElementById("card-info");
      // if (infoBox.style.display == "block") return;

      const id = container.dataset.id;
      const source = container.dataset.source;
      removeCard(source, id);
    });

    div.addEventListener("mouseleave", () => {
      const infoBox = document.getElementById("card-info");
      infoBox.style.left = `1vw`;
      infoBox.style.top = `1vw`;
      infoBox.innerHTML = "";
      infoBox.style.display = "none";
    });

    div.addEventListener("mouseenter", (e) => {
      const infoBox = document.getElementById("card-info");

      const container = e.target.closest(".decklistCard");
      if (!container) return;

      const id = container.dataset.id;
      const card = cards.find((c) => c.id == id);

      infoBox.innerHTML = `
    <div class="popUpCard">
      <img src="${card.image}"/>
    </div>
    <div class="popUpDetails">
      <strong>${card.name}</strong><br/>
      <b>Cost</b>: ${card.cmc}<br/>
      <b>Identity</b>: ${card.identity}<br/>
      ${card.metadata ? "<br>" + card.metadata + "<br/>" : ""}
    </div>
  `;

      infoBox.style.left = `${Math.min(
        Math.max(e.pageX - infoBox.offsetWidth / 2, window.innerWidth * 0.05),
        window.innerWidth * 0.83 - infoBox.offsetWidth,
      )}px`;
      infoBox.style.top = `${Math.max(
        Math.min(
          e.pageY - infoBox.offsetHeight / 2,
          window.innerHeight * 0.985 - infoBox.offsetHeight,
        ),
        window.innerHeight * 0.175,
      )}px`;
      infoBox.style.display = "block";
    });
  });
}

document.addEventListener("click", () => {
  const infoBox = document.getElementById("card-info");
  infoBox.style.left = `1vw`;
  infoBox.style.top = `1vw`;
  infoBox.innerHTML = "";
  infoBox.style.display = "none";
});

document.getElementById("card-list-panel").addEventListener("scroll", () => {
  const infoBox = document.getElementById("card-info");
  infoBox.style.left = `1vw`;
  infoBox.style.top = `1vw`;
  infoBox.innerHTML = "";
  infoBox.style.display = "none";
});

// DONE
function setCardListCardsClickable() {
  const cardList = document.getElementById("card-list-panel");
  cardList.querySelectorAll(".card").forEach((div) => {
    div.addEventListener("click", (e) => {
      const container = e.target.closest(".card");
      if (!container || container.classList.contains("disabled")) return;

      const infoBox = document.getElementById("card-info");
      if (infoBox.style.display == "block") return;

      const id = container.dataset.id;
      addCard("list", id);
    });

    div.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const infoBox = document.getElementById("card-info");

      const container = e.target.closest(".card");
      if (!container) return;

      const id = container.dataset.id;
      const card = cards.find((c) => c.id == id);

      infoBox.innerHTML = `
    <div class="popUpCard">
      <img src="${card.image}"/>
    </div>
    <div class="popUpDetails">
      <strong>${card.name}</strong><br/>
      <b>Cost</b>: ${card.cmc}<br/>
      <b>Identity</b>: ${card.identity}<br/>
      ${card.metadata ? "<br>" + card.metadata + "<br/>" : ""}
    </div>
  `;
      infoBox.style.left = `${Math.min(
        Math.max(e.pageX - infoBox.offsetWidth / 2, window.innerWidth * 0.05),
        window.innerWidth * 0.83 - infoBox.offsetWidth,
      )}px`;
      infoBox.style.top = `${Math.max(
        Math.min(
          e.pageY - infoBox.offsetHeight / 2,
          window.innerHeight * 0.985 - infoBox.offsetHeight,
        ),
        window.innerHeight * 0.175,
      )}px`;
      infoBox.style.display = "block";
    });
  });
}

// DONE
function filterCardListCards() {
  const filterInput = document.getElementById("filter-input");
  const terms = filterInput.value
    .toLowerCase()
    .split(",")
    .map((term) => term.trim())
    .filter((term) => term !== "");

  const musts = terms.filter((t) => t.startsWith("+")).map((t) => t.slice(1));

  const excludes = terms
    .filter((t) => t.startsWith("-"))
    .map((t) => t.slice(1));

  const includes = terms.filter(
    (t) => !t.startsWith("+") && !t.startsWith("-"),
  );

  const filteredCards = cards.filter((card) => {
    const text = [
      card.name,
      card.cost,
      card.text,
      `identity: ${card.identity.replace(/[{}]/g, " ").trim()}identity:${card.identity.replace(/[{}]/g, " ").trim()}`,
      `${card.type
        .split(" ")
        .map((e) => `type: ${e}`)
        .join("")}${card.type
        .split(" ")
        .map((e) => `type:${e}`)
        .join("")}`,
      card.type.includes("Creature")
        ? card.stats.split("/").length > 0
          ? `attack: ${card.stats.split("/")[0]}health: ${card.stats.split("/")[1]}attack:${card.stats.split("/")[0]}health:${card.stats.split("/")[1]}`
          : card.stats
        : card.type.includes("Artifact")
          ? card.stats.split("/").length > 0
            ? `attack: ${card.stats.split("/")[0]}durability: ${card.stats.split("/")[1]}attack:${card.stats.split("/")[0]}durability:${card.stats.split("/")[1]}`
            : card.stats
          : card.stats,
      `rarity: ${card.rarity}rarity:${card.rarity}`,
      `cost: ${card.cmc}mana: ${card.cmc}cost:${card.cmc}mana:${card.cmc}`,
      card.info,
    ]
      .join(" ")
      .toLowerCase();

    if (["unaddable", "fabled"].includes(card.status)) {
      return false;
    }

    if (musts.length && !musts.every((term) => text.includes(term))) {
      return false;
    }

    if (excludes.some((term) => text.includes(term))) {
      return false;
    }

    if (includes.length && !includes.some((term) => text.includes(term))) {
      return false;
    }

    return true;
  });

  renderCardList(filteredCards);
}

// DONE
function setCardListCardEvents() {
  setCardListCardsClickable();
  setCardListCardsDraggable();
}

// DONE
function loadDeckList() {
  deck.length = 0;
  updateCardCounts();

  const deckCode = document.getElementById("deckCode");
  const encodedDeckCode = deckCode.value;
  if (!encodedDeckCode) {
    filterCardListCards();
    return;
  }

  const deckCodeString = pako.inflate(
    Uint8Array.from(atob(encodedDeckCode), (c) => c.charCodeAt(0)),
    { to: "string" },
  );

  const deckCodeArray = deckCodeString.split(":");

  for (let cardString of deckCodeArray) {
    let source = "";
    switch (cardString[0]) {
      case "#":
        source = "commander";
        cardString = cardString.slice(1);
        break;
      case "/":
        source = "sideboard";
        cardString = cardString.slice(1);
        break;
      case "x":
        source = "extra";
        cardString = cardString.slice(1);
        break;
      default:
        source = "list";
    }
    const id = parseInt(cardString.slice(0, -1), 16);
    const deckCopies = parseInt(cardString.slice(-1), 16);

    const card = cards.find((card) => card.id == id);
    if (!card) continue;

    card.source = source;
    if (source == "commander") {
      addCard(source, id);
    }
    else {
      deck.push({ ...card, deckCopies: Math.min(+deckCopies, card.copies) });
      updateSelection(id);
    }
  }

  deck.sort((a, b) => {
    if (a.identity !== b.identity) return b.identity.localeCompare(a.identity);
    if (a.cmc !== b.cmc) return a.cmc - b.cmc;
    if (a.name !== b.name) return a.name.localeCompare(b.name);
  });

  updateCardCounts();
}

// DONE
function renderDeckListPeripherals() {
  renderDeckCode();
  renderDeckPanel();
}

// DONE
function renderDeckCode() {
  const deckCode = document.getElementById("deckCode");
  if (deck.length == 0) {
    deckCode.value = "";
    return;
  }

  const deckCodeString = deck
    .map(
      (card) =>
        `${sourceSymbol(card.source)}${Number(card.id).toString(16).toUpperCase()}${Number(
          card.deckCopies,
        )
          .toString(16)
          .toUpperCase()}`,
    )
    .join(":");

  // console.log(deckCodeString);

  const encodedDeckCode = btoa(
    String.fromCharCode(...pako.deflate(deckCodeString)),
  );

  deckCode.value = encodedDeckCode;
  deckCode.scrollLeft = deckCode.scrollWidth;
}

// DONE
function renderDeckPanel() {
  const totalDeckText = document.getElementById("totalDeck");
  totalDeckText.innerHTML = `Deck: ${totalDeck}`;

  const totalSideboardText = document.getElementById("totalSideboard");
  if (totalSideboard > 0 || totalSideboardSlots > 0) {
    totalSideboardText.innerHTML = `Sideboard: ${totalSideboard}/${totalSideboardSlots}`;
  } else {
    totalSideboardText.innerHTML = ``;
  }
  totalDeckText.innerHTML = `Deck: ${totalDeck}/40`;

  const totalCreaturesText = document.getElementById("totalCreatures");
  totalCreaturesText.innerHTML = `Creatures: ${totalCreatures}`;

  const totalDrawText = document.getElementById("totalDraw");
  totalDrawText.innerHTML = `Draw: ${totalDraw}`;

  const totalSpellsText = document.getElementById("totalSpells");
  totalSpellsText.innerHTML = `Spells: ${totalSpells}`;

  const totalSorceriesText = document.getElementById("totalSorceries");
  totalSorceriesText.innerHTML = `Sorcery: ${totalSorceries}`;

  const totalInstantsText = document.getElementById("totalInstants");
  totalInstantsText.innerHTML = `Instant: ${totalInstants}`;

  const totalAurasText = document.getElementById("totalAuras");
  totalAurasText.innerHTML = `Aura: ${totalAuras}`;

  const totalEnchantmentsText = document.getElementById("totalEnchantments");
  totalEnchantmentsText.innerHTML = `Enchantment: ${totalEnchantments}`;

  const totalQuestsText = document.getElementById("totalQuests");
  totalQuestsText.innerHTML = `Quest: ${totalQuests}`;

  const totalArtifactsText = document.getElementById("totalArtifacts");
  totalArtifactsText.innerHTML = `Artifacts: ${totalArtifacts}`;

  const totalWeaponsText = document.getElementById("totalWeapons");
  totalWeaponsText.innerHTML = `Weapon: ${totalWeapons}`;

  const totalRunesText = document.getElementById("totalRunes");
  if (totalRunes > 0) {
    totalRunesText.innerHTML = `Runes: ${totalRunes}`;
  } else {
    totalRunesText.innerHTML = ``;
  }

  const totalTokensText = document.getElementById("totalTokens");
  if (totalTokens > 0) {
    totalTokensText.innerHTML = `Tokens: ${totalTokens}`;
  } else {
    totalTokensText.innerHTML = ``;
  }

  const costAvgText = document.getElementById("costAvg");
  costAvgText.innerHTML = `Avg: ${costAvg}`;

  const cost0Text = document.getElementById("cost0");
  cost0Text.innerHTML = `0: ${cost0}`;

  const cost1Text = document.getElementById("cost1");
  cost1Text.innerHTML = `1: ${cost1}`;

  const cost2Text = document.getElementById("cost2");
  cost2Text.innerHTML = `2: ${cost2}`;

  const cost3Text = document.getElementById("cost3");
  cost3Text.innerHTML = `3: ${cost3}`;

  const cost4Text = document.getElementById("cost4");
  cost4Text.innerHTML = `4: ${cost4}`;

  const cost5Text = document.getElementById("cost5");
  cost5Text.innerHTML = `5: ${cost5}`;

  const cost6Text = document.getElementById("cost6");
  cost6Text.innerHTML = `6: ${cost6}`;

  const cost7Text = document.getElementById("cost7");
  cost7Text.innerHTML = `7: ${cost7}`;

  const cost8Text = document.getElementById("cost8");
  cost8Text.innerHTML = `8: ${cost8}`;

  const cost9Text = document.getElementById("cost9");
  cost9Text.innerHTML = `9: ${cost9}`;

  const cost10plusText = document.getElementById("cost10plus");
  cost10plusText.innerHTML = `10+: ${cost10plus}`;
}

function updateCardCounts() {
  totalRunes = deck
    .filter((card) => card.type.toLowerCase() === "rune")
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalTokens = deck
    .filter((card) => card.type.toLowerCase().includes("token"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalDeck = deck
    .filter((card) => card.source.toLowerCase() === "list")
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalSideboard = deck
    .filter((card) => card.source.toLowerCase() === "sideboard")
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalSideboardSlots = deck.reduce((sum, card) => {
    const match = card.text.match(/sideboard\s*\((\d+)\)/i);
    return match ? sum + Number(match[1]) : sum;
  }, 0);

  totalCreatures = deck
    .filter((card) => card.type.toLowerCase().includes("creature") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalDraw = deck
    .filter((card) => card.text.toLowerCase().includes("draw") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalSpells = deck
    .filter((card) => card.type.toLowerCase().includes("spell") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalSorceries = deck
    .filter((card) => card.type.toLowerCase().includes("sorcery") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalInstants = deck
    .filter((card) => card.type.toLowerCase().includes("instant") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalAuras = deck
    .filter((card) => card.type.toLowerCase().includes("aura") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalEnchantments = deck
    .filter((card) => card.type.toLowerCase().includes("enchantment") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalQuests = deck
    .filter((card) => card.type.toLowerCase().includes("quest") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalArtifacts = deck
    .filter((card) => card.type.toLowerCase().includes("artifact") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  totalWeapons = deck
    .filter((card) => card.type.toLowerCase().includes("weapon") && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  costAvg = totalDeck > 0 ? (deck.filter(card => card.source === "list").reduce((sum, card) => sum + card.cmc * card.deckCopies, 0) / totalDeck).toFixed(2) : 0;
    
  cost0 = deck
    .filter((card) => card.cmc === 0 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost1 = deck
    .filter((card) => card.cmc === 1 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost2 = deck
    .filter((card) => card.cmc === 2 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost3 = deck
    .filter((card) => card.cmc === 3 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost4 = deck
    .filter((card) => card.cmc === 4 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost5 = deck
    .filter((card) => card.cmc === 5 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost6 = deck
    .filter((card) => card.cmc === 6 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost7 = deck
    .filter((card) => card.cmc === 7 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost8 = deck
    .filter((card) => card.cmc === 8 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost9 = deck
    .filter((card) => card.cmc === 9 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);

  cost10plus = deck
    .filter((card) => card.cmc >= 10 && !card.source.toLowerCase().includes("sideboard") && !card.source.toLowerCase().includes("extra"))
    .reduce((sum, card) => sum + card.deckCopies, 0);
}

function updateSelection(id) {
  const clc = document.querySelector(`[data-id="${String(id)}"]`);
  if (!clc) return;

  const card = cards.find((c) => c.id == id);
  if (!card) return;

  const deckVersions = deck.filter((c) => c.id == id && (c.source != 'extra' || c.type == 'Rune' || c.type.includes('Token')));
  const totalDeckCopies = deckVersions.reduce(
    (sum, c) => sum + (c.deckCopies ?? 0),
    0,
  );

  clc.classList.toggle(
    "disabled",
    deckVersions.length !== 0 && totalDeckCopies >= card.copies,
  );
}

function flashCardAnimation(selectorString) {
  const container = document.querySelector(selectorString);
  if (!container) return;

  container.classList.remove("flashCard");
  void container.offsetWidth;
  container.classList.add("flashCard");
}

function sourceSymbol(source) {
  switch (source) {
    case "commander":
      return "#";
    case "sideboard":
      return "/";
    case "extra":
      return "x";
    default:
      return "";
  }
}
