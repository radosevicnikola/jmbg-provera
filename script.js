var gradovi = {
    "10": "Banja Luka", "11": "Bihać", "12": "Doboj", "13": "Goražde",
    "14": "Livno", "15": "Mostar", "16": "Prijedor", "17": "Sarajevo",
    "18": "Tuzla", "19": "Zenica",
    "71": "Beograd", "72": "Šumadija i Pomoravlje", "73": "Niš",
    "74": "Južna Morava", "75": "Zaječar", "76": "Podunavlje",
    "77": "Podrinje i Kolubara", "78": "Kraljevo", "79": "Užice",
    "80": "Novi Sad", "81": "Sombor", "82": "Subotica", "85": "Zrenjanin",
    "86": "Pančevo", "87": "Kikinda", "88": "Ruma", "89": "Sremska Mitrovica",
    "91": "Priština", "92": "Kosovska Mitrovica", "93": "Peć",
    "94": "Đakovica", "95": "Prizren", "96": "Gnjilane"
};

// Racuna kontrolnu cifru od prvih 12 cifara.
// Vraca -1 ako takva kombinacija ne moze da postoji.
function kontrolnaCifra(jmbg) {
    var tezine = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    var zbir = 0;

    for (var i = 0; i < 12; i++) {
        zbir = zbir + tezine[i] * parseInt(jmbg.charAt(i));
    }

    var m = 11 - (zbir % 11);

    if (m == 11) {
        return 0;
    }
    if (m == 10) {
        return -1;
    }
    return m;
}

// Vraca naziv drzave (i grada ako je poznat) za broj regiona.
function nazivRegiona(region) {
    var r = parseInt(region, 10);
    var drzava;

    if (r <= 9) {
        drzava = "Stranci";
    } else if (r <= 19) {
        drzava = "Bosna i Hercegovina";
    } else if (r >= 21 && r <= 29) {
        drzava = "Crna Gora";
    } else if (r >= 30 && r <= 39) {
        drzava = "Hrvatska";
    } else if (r >= 41 && r <= 49) {
        drzava = "Severna Makedonija";
    } else if (r >= 50 && r <= 59) {
        drzava = "Slovenija";
    } else if (r >= 70 && r <= 79) {
        drzava = "Srbija (centralna)";
    } else if (r >= 80 && r <= 89) {
        drzava = "Srbija (Vojvodina)";
    } else if (r >= 90) {
        drzava = "Kosovo i Metohija";
    } else {
        return "";
    }

    if (gradovi[region]) {
        drzava = drzava + " — " + gradovi[region];
    }
    return drzava;
}

// Brza provera dok korisnik kuca.
function proveriJmbg() {
    var polje = document.getElementById("jmbg");
    var poruka = document.getElementById("poruka");
    var regExpJmbg = /^[0-9]{13}$/;

    document.getElementById("rezultat").innerHTML = "";

    if (polje.value.length < 13) {
        poruka.className = "poruka";
        poruka.innerHTML = polje.value.length + " / 13 cifara";
        return false;
    }

    if (!regExpJmbg.test(polje.value)) {
        poruka.className = "poruka greska";
        poruka.innerHTML = "JMBG sme da sadrži samo cifre.";
        return false;
    }

    var k = kontrolnaCifra(polje.value);

    if (k == -1 || k != parseInt(polje.value.charAt(12))) {
        poruka.className = "poruka greska";
        poruka.innerHTML = "Kontrolna cifra nije ispravna.";
        return false;
    }

    poruka.className = "poruka ok";
    poruka.innerHTML = "Format i kontrolna cifra su ispravni. Kliknite Proveri za detalje.";
    return true;
}

// Cela provera posle klika na dugme Proveri.
function proveriSve() {
    var jmbg = document.getElementById("jmbg").value;
    var rezultat = document.getElementById("rezultat");
    var greske = [];

    if (!/^[0-9]{13}$/.test(jmbg)) {
        rezultat.innerHTML = "<div class='summary neispravan'>✗ JMBG mora imati tačno 13 cifara.</div>";
        return;
    }

    // Rastavljanje na delove: DD MM GGG RR BBB K
    var dan = parseInt(jmbg.substring(0, 2), 10);
    var mesec = parseInt(jmbg.substring(2, 4), 10);
    var ggg = parseInt(jmbg.substring(4, 7), 10);
    var region = jmbg.substring(7, 9);
    var broj = parseInt(jmbg.substring(9, 12), 10);
    var kontrolna = parseInt(jmbg.charAt(12));

    var godina;
    if (ggg >= 800) {
        godina = 1000 + ggg;
    } else {
        godina = 2000 + ggg;
    }

    // Datum rodjenja
    var datum = new Date(godina, mesec - 1, dan);
    if (datum.getFullYear() != godina || datum.getMonth() != mesec - 1 || datum.getDate() != dan) {
        greske.push("Datum rođenja ne postoji.");
    } else if (datum > new Date()) {
        greske.push("Datum rođenja je u budućnosti.");
    }

    // Pol
    var pol;
    if (broj < 500) {
        pol = "Muški";
    } else {
        pol = "Ženski";
    }

    // Region
    var nazivReg = nazivRegiona(region);
    if (nazivReg == "") {
        nazivReg = "Nepoznat";
        greske.push("Nepoznat broj regiona (" + region + ").");
    }

    // Kontrolna cifra
    var k = kontrolnaCifra(jmbg);
    if (k == -1) {
        greske.push("Ova kombinacija cifara ne može imati ispravnu kontrolnu cifru.");
    } else if (k != kontrolna) {
        greske.push("Kontrolna cifra je " + kontrolna + ", a trebalo bi da bude " + k + ".");
    }

    // Ispis rezultata
    var html = "";

    if (greske.length == 0) {
        html = html + "<div class='summary ispravan'>✓ JMBG je ispravan</div>";
    } else {
        html = html + "<div class='summary neispravan'>✗ JMBG nije ispravan<ul>";
        for (var i = 0; i < greske.length; i++) {
            html = html + "<li>" + greske[i] + "</li>";
        }
        html = html + "</ul></div>";
    }

    var datumTekst = String(dan).padStart(2, "0") + "." + String(mesec).padStart(2, "0") + "." + godina + ".";

    html = html + "<div class='result-box'><span>Datum rođenja:</span> <strong>" + datumTekst + "</strong></div>";
    html = html + "<div class='result-box'><span>Pol:</span> <strong>" + pol + "</strong></div>";
    html = html + "<div class='result-box'><span>Region:</span> <strong>" + nazivReg + " (" + region + ")</strong></div>";
    html = html + "<div class='result-box'><span>Kontrolna cifra:</span> <strong>" + kontrolna + "</strong></div>";

    rezultat.innerHTML = html;
}

// Pravi nasumican ispravan JMBG za testiranje.
function generisiPrimer() {
    var regioni = ["71", "72", "73", "80", "82", "85"];
    var jmbg = "";
    var k = -1;

    while (k == -1) {
        var godina = 1950 + Math.floor(Math.random() * 60);
        var mesec = 1 + Math.floor(Math.random() * 12);
        var dan = 1 + Math.floor(Math.random() * 28);
        var region = regioni[Math.floor(Math.random() * regioni.length)];
        var broj = Math.floor(Math.random() * 1000);

        jmbg = String(dan).padStart(2, "0")
             + String(mesec).padStart(2, "0")
             + String(godina).substring(1)
             + region
             + String(broj).padStart(3, "0");

        k = kontrolnaCifra(jmbg);
    }

    document.getElementById("jmbg").value = jmbg + k;
    proveriJmbg();
}
