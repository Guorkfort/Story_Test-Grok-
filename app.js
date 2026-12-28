(function () {
  const data = window.GUIDE_DATA;
  const castGrid = document.getElementById("cast-grid");
  const locationGrid = document.getElementById("location-grid");
  const searchInput = document.getElementById("cast-search");
  const statusEl = document.getElementById("cast-status");
  const emptyEl = document.getElementById("cast-empty");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));

  const modal = document.getElementById("cast-modal");
  const modalPortrait = document.getElementById("modal-portrait");
  const modalFaction = document.getElementById("modal-faction");
  const modalName = document.getElementById("modal-name");
  const modalNickname = document.getElementById("modal-nickname");
  const modalMeta = document.getElementById("modal-meta");
  const modalBio = document.getElementById("modal-bio");
  const modalAppearance = document.getElementById("modal-appearance");

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDescription = document.getElementById("lightbox-description");

  let activeFilter = "all";
  let searchQuery = "";
  let visibleCharacters = data.characters.slice();
  let activeCharacterIndex = 0;
  let activeLocationIndex = 0;
  let lastFocus = null;
  const mapPins = Array.from(document.querySelectorAll(".pin"));
  const placeRegion = document.getElementById("place-region");
  const placeTitle = document.getElementById("place-title");
  const placeFaction = document.getElementById("place-faction");
  const placeDescription = document.getElementById("place-description");
  const placeThumb = document.getElementById("place-thumb");
  const placeThumbImg = document.getElementById("place-thumb-img");

  function displayName(character) {
    return character.nickname ? character.name + ' "' + character.nickname + '"' : character.name;
  }

  function matchesFilter(character) {
    if (activeFilter === "all") return true;
    return character.group === activeFilter;
  }

  function matchesSearch(character) {
    if (!searchQuery) return true;
    const haystack = [
      character.name,
      character.nickname,
      character.role,
      character.faction,
      String(character.age)
    ].join(" ").toLowerCase();
    return haystack.indexOf(searchQuery) !== -1;
  }

  function renderCast() {
    visibleCharacters = data.characters.filter(function (character) {
      return matchesFilter(character) && matchesSearch(character);
    });

    castGrid.innerHTML = "";
    visibleCharacters.forEach(function (character, index) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cast-card";
      card.setAttribute("data-character-id", character.id);
      card.innerHTML =
        '<img src="' + character.portrait + '" alt="Portrait of ' + displayName(character) + '" width="450" height="600">' +
        '<div class="cast-card-body">' +
          "<h3>" + character.name + "</h3>" +
          '<p class="nickname">' + (character.nickname ? '"' + character.nickname + '"' : "&nbsp;") + "</p>" +
          '<p class="meta">Age ' + character.age + " · " + character.role + "</p>" +
          '<span class="badge">' + character.faction + "</span>" +
        "</div>";
      card.addEventListener("click", function () {
        openCharacter(index);
      });
      castGrid.appendChild(card);
    });

    const count = visibleCharacters.length;
    statusEl.textContent = count === 1 ? "Showing 1 character" : "Showing " + count + " characters";
    emptyEl.hidden = count !== 0;
  }

  function renderLocations() {
    locationGrid.innerHTML = "";
    data.locations.forEach(function (location, index) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "location-card";
      card.innerHTML =
        '<img src="' + location.image + '" alt="' + location.title + '" width="800" height="450" loading="lazy">' +
        '<div class="location-card-body">' +
          "<h3>" + location.title + "</h3>" +
          "<p>" + location.description + "</p>" +
        "</div>";
      card.addEventListener("click", function () {
        openLocation(index);
      });
      locationGrid.appendChild(card);
    });
  }

  function setFilter(filter) {
    activeFilter = filter;
    filterTabs.forEach(function (tab) {
      const selected = tab.getAttribute("data-filter") === filter;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
    });
    renderCast();
  }

  function openCharacter(index) {
    if (!visibleCharacters.length) return;
    activeCharacterIndex = (index + visibleCharacters.length) % visibleCharacters.length;
    const character = visibleCharacters[activeCharacterIndex];
    lastFocus = document.activeElement;
    modalPortrait.src = character.portrait;
    modalPortrait.alt = "Portrait of " + displayName(character);
    modalFaction.textContent = character.faction;
    modalName.textContent = character.name;
    modalNickname.textContent = character.nickname ? '"' + character.nickname + '"' : "";
    modalNickname.hidden = !character.nickname;
    modalMeta.textContent = "Age " + character.age + " · " + character.role;
    modalBio.textContent = character.bio;
    modalAppearance.textContent = "Appearance: " + character.appearance;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }

  function closeCharacter() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function openLocation(index) {
    activeLocationIndex = (index + data.locations.length) % data.locations.length;
    const location = data.locations[activeLocationIndex];
    lastFocus = document.activeElement;
    lightboxImage.src = location.image;
    lightboxImage.alt = location.title;
    lightboxTitle.textContent = location.title;
    lightboxDescription.textContent = location.description;
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    lightbox.querySelector(".modal-close").focus();
  }

  function closeLocation() {
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setFilter(tab.getAttribute("data-filter"));
    });
  });

  searchInput.addEventListener("input", function () {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderCast();
  });

  document.getElementById("modal-prev").addEventListener("click", function () {
    openCharacter(activeCharacterIndex - 1);
  });
  document.getElementById("modal-next").addEventListener("click", function () {
    openCharacter(activeCharacterIndex + 1);
  });
  document.getElementById("lightbox-prev").addEventListener("click", function () {
    openLocation(activeLocationIndex - 1);
  });
  document.getElementById("lightbox-next").addEventListener("click", function () {
    openLocation(activeLocationIndex + 1);
  });

  modal.querySelectorAll("[data-close-modal]").forEach(function (el) {
    el.addEventListener("click", closeCharacter);
  });
  lightbox.querySelectorAll("[data-close-lightbox]").forEach(function (el) {
    el.addEventListener("click", closeLocation);
  });

  document.addEventListener("keydown", function (event) {
    if (!modal.hidden) {
      if (event.key === "Escape") closeCharacter();
      if (event.key === "ArrowLeft") openCharacter(activeCharacterIndex - 1);
      if (event.key === "ArrowRight") openCharacter(activeCharacterIndex + 1);
    } else if (!lightbox.hidden) {
      if (event.key === "Escape") closeLocation();
      if (event.key === "ArrowLeft") openLocation(activeLocationIndex - 1);
      if (event.key === "ArrowRight") openLocation(activeLocationIndex + 1);
    }
  });

  function landmarkById(id) {
    return data.landmarks.find(function (landmark) {
      return landmark.id === id;
    });
  }

  function selectLandmark(id) {
    const landmark = landmarkById(id);
    if (!landmark) return;

    mapPins.forEach(function (pin) {
      pin.setAttribute("aria-pressed", pin.getAttribute("data-landmark") === id ? "true" : "false");
    });

    placeRegion.textContent = landmark.region;
    placeTitle.textContent = landmark.title;
    placeFaction.textContent = landmark.faction;
    placeDescription.textContent = landmark.description;

    if (landmark.image) {
      placeThumb.hidden = false;
      placeThumbImg.src = landmark.image;
      placeThumbImg.alt = landmark.imageAlt;
      placeThumb.setAttribute("data-location-image", landmark.image);
    } else {
      placeThumb.hidden = true;
      placeThumbImg.removeAttribute("src");
      placeThumbImg.alt = "";
      placeThumb.removeAttribute("data-location-image");
    }
  }

  mapPins.forEach(function (pin) {
    pin.addEventListener("click", function () {
      selectLandmark(pin.getAttribute("data-landmark"));
    });
  });

  placeThumb.addEventListener("click", function () {
    const image = placeThumb.getAttribute("data-location-image");
    const index = data.locations.findIndex(function (location) {
      return location.image === image;
    });
    if (index >= 0) openLocation(index);
  });

  renderCast();
  renderLocations();
  selectLandmark("town");
})();
