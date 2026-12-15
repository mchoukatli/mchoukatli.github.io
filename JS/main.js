document.documentElement.classList.add("js");

const sections = document.querySelectorAll("main section");
const liens = document.querySelectorAll("nav ul a");
const menu = document.querySelector("nav ul");
let sectionPrecedente = null;

function mettreAJourMenu() {
    let sectionActive = ""; // "" = accueil (lien href="#")
    const decalage = window.innerHeight * 0.35;

    sections.forEach(function (section) {
        if (window.scrollY + decalage >= section.offsetTop) {
            sectionActive = section.id;
        }
    });

    // Tout en bas de la page : dernière section
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 5) {
        sectionActive = sections[sections.length - 1].id;
    }

    if (sectionActive === sectionPrecedente) {
        return;
    }
    sectionPrecedente = sectionActive;

    liens.forEach(function (lien) {
        const actif = lien.getAttribute("href") === "#" + sectionActive;
        lien.classList.toggle("actif", actif);

        // Sur téléphone, le menu défile horizontalement : on garde le lien actif visible
        if (actif && menu.scrollWidth > menu.clientWidth) {
            menu.scrollTo({
                left: lien.offsetLeft - menu.clientWidth / 2 + lien.offsetWidth / 2,
                behavior: "smooth"
            });
        }
    });
}

window.addEventListener("scroll", mettreAJourMenu, { passive: true });
window.addEventListener("resize", mettreAJourMenu);
mettreAJourMenu();

// Apparition douce
const blocs = document.querySelectorAll(".revele");

if ("IntersectionObserver" in window) {
    const observateur = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (entree) {
            if (entree.isIntersecting) {
                entree.target.classList.add("visible");
                observateur.unobserve(entree.target);
            }
        });
    }, { threshold: 0.12 });

    blocs.forEach(function (bloc) {
        observateur.observe(bloc);
    });
} else {
    blocs.forEach(function (bloc) {
        bloc.classList.add("visible");
    });
}

// 3. Cartes cliquables : ouvrent une fiche détaillée
document.querySelectorAll("[data-fiche]").forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        const fiche = document.getElementById(bouton.dataset.fiche);
        fiche.showModal();
        fiche.scrollTop = 0;
        document.documentElement.classList.add("fiche-ouverte");
    });
});

document.querySelectorAll(".fiche").forEach(function (fiche) {
    // bouton « fermer »
    fiche.querySelector(".fermer").addEventListener("click", function () {
        fiche.close();
    });
    // clic en dehors de la fiche
    fiche.addEventListener("click", function (evenement) {
        if (evenement.target === fiche) {
            fiche.close();
        }
    });
    // Échap ou fermeture : on rend le défilement à la page
    fiche.addEventListener("close", function () {
        document.documentElement.classList.remove("fiche-ouverte");
    });
});

// 4. Carrousels de photos dans les fiches projets
document.querySelectorAll("[data-carrousel]").forEach(function (carrousel) {
    const piste = carrousel.querySelector(".carrousel-piste");
    const photos = piste.querySelectorAll("img");
    const legende = carrousel.querySelector(".legende");
    const points = carrousel.querySelectorAll(".points button");
    const precedente = carrousel.querySelector(".precedente");
    const suivante = carrousel.querySelector(".suivante");
    let actuelle = 0;

    function aller(numero) {
        const total = photos.length;
        actuelle = (numero + total) % total; // on boucle : après la dernière, la première
        piste.scrollTo({ left: actuelle * piste.clientWidth, behavior: "smooth" });
    }

    function mettreAJour() {
        const numero = Math.round(piste.scrollLeft / Math.max(piste.clientWidth, 1));
        actuelle = numero;
        legende.textContent = photos[numero].dataset.legende;
        points.forEach(function (point, i) {
            point.classList.toggle("actif", i === numero);
        });
    }

    if (precedente) {
        precedente.addEventListener("click", function () { aller(actuelle - 1); });
        suivante.addEventListener("click", function () { aller(actuelle + 1); });
    }
    points.forEach(function (point, i) {
        point.addEventListener("click", function () { aller(i); });
    });
    piste.addEventListener("scroll", function () {
        window.requestAnimationFrame(mettreAJour);
    }, { passive: true });

    // flèches du clavier quand la fiche est ouverte
    const fiche = carrousel.closest(".fiche");
    fiche.addEventListener("keydown", function (evenement) {
        if (photos.length < 2) { return; }
        if (evenement.key === "ArrowRight") { aller(actuelle + 1); }
        if (evenement.key === "ArrowLeft") { aller(actuelle - 1); }
    });
    // à chaque ouverture, on repart de la première photo
    document.querySelectorAll('[data-fiche="' + fiche.id + '"]').forEach(function (bouton) {
        bouton.addEventListener("click", function () {
            piste.scrollTo({ left: 0, behavior: "auto" });
            mettreAJour();
        });
    });
});

// Bouton pour remonter : il apparaît quand on a quitté l'accueil
const remonter = document.querySelector(".remonter");

function afficherRemonter() {
    remonter.classList.toggle("visible", window.scrollY > window.innerHeight * 0.6);
}

window.addEventListener("scroll", afficherRemonter, { passive: true });
afficherRemonter();
