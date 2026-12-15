// Vocabular românesc pentru Cinci litere (Tappa 44), scris de mână pentru joc: nicio descărcare și niciun serviciu extern.
// PAROLE_CINQUE: cuvinte obișnuite care pot fi cuvântul secret (și sunt acceptate ca încercări).
// PAROLE_CINQUE_EXTRA: alte cuvinte acceptate doar ca încercări (plurale, forme ale verbelor, cuvinte mai rare).
// Cuvintele își păstrează diacriticele (ș și ț cu virgulă): se compară fără ele, iar la final se arată scrise corect.
// Nu este un dicționar complet: unele cuvinte reale pot fi refuzate.
const PAROLE_CINQUE = [
    "acasă", "aceea", "acest", "acolo", "acord", "actor", "adânc", "afară", "agent", "albie",
    "album", "alege", "altul", "aluat", "anual", "arenă", "arici", "aripă", "aromă", "atent",
    "atlas", "avion", "baltă", "bancă", "barcă", "barză", "baton", "bazin", "biban", "bilet",
    "birou", "blană", "bluză", "boabă", "boltă", "bombă", "brumă", "bunic", "buric", "burtă",
    "buton", "cablu", "cadou", "cadru", "cafea", "caiet", "câine", "capră", "carne", "carte",
    "cască", "cauză", "ceapă", "ceară", "ceață", "cheie", "chiar", "cifră", "cireș", "cizmă",
    "clasă", "clipă", "coadă", "coajă", "codru", "colac", "coleg", "colet", "copac", "copil",
    "covor", "cremă", "cruce", "cupru", "curaj", "curte", "cutie", "cuțit", "dafin", "deget",
    "deloc", "desen", "dinte", "drept", "dulap", "dulce", "ecran", "faptă", "fazan", "fiică",
    "final", "flaut", "fluid", "formă", "fragă", "frate", "frică", "fruct", "furcă", "furie",
    "găină", "gardă", "gâscă", "glumă", "grajd", "grijă", "haină", "hamac", "hartă", "hotel",
    "iarbă", "iarnă", "ideal", "inimă", "joacă", "lacăt", "lalea", "lampă", "lapte", "largă",
    "leneș", "liber", "limbă", "linie", "listă", "litru", "lucru", "luptă", "mamut", "medic",
    "mesaj", "metal", "metru", "miere", "minge", "minte", "moară", "model", "molid", "munte",
    "muzeu", "nisip", "noroc", "nufăr", "număr", "nuntă", "oaste", "obraz", "omidă", "ordin",
    "orice", "pahar", "pâine", "palat", "panou", "parte", "pască", "perie", "pernă", "pește",
    "piață", "piele", "pilot", "pirat", "plajă", "plată", "plumb", "poftă", "poștă", "prânz",
    "prima", "prost", "pulpă", "punct", "pușcă", "radio", "rapid", "roată", "robot", "sabie",
    "salut", "sânge", "sanie", "scară", "scaun", "seară", "secol", "sfânt", "sirop", "soare",
    "spadă", "spate", "sport", "stâlp", "struț", "sunet", "tablă", "talpă", "tânăr", "tavan",
    "tigru", "tunet", "turmă", "unchi", "unghi", "vagon", "vapor", "vatră", "vecin", "verde",
    "vesel", "viață", "vițel", "vulpe", "zahăr", "zebră", "zidar"
];
const PAROLE_CINQUE_EXTRA = [
    "ajută", "albul", "aleea", "aluni", "amici", "anume", "apare", "apele", "arată", "ardea",
    "asudă", "atins", "aurul", "avere", "băiat", "bănci", "banii", "bărci", "băuse", "bluze",
    "bolți", "bombe", "bucle", "butoi", "cădea", "cadre", "câini", "calul", "cămin", "cânta",
    "capre", "cărți", "cărui", "cerea", "cerul", "cerut", "cifre", "citea", "clase", "clipe",
    "cobor", "cocoș", "codri", "copie", "copii", "corbi", "crede", "cruci", "curge", "cutii",
    "dădea", "dansa", "dinți", "doare", "dormi", "dulci", "făcut", "fapte", "fiice", "filme",
    "focul", "forme", "frați", "fugea", "fumul", "furci", "găini", "gâște", "ghete", "glume",
    "grăbi", "grele", "griji", "haine", "hărți", "ierni", "inimi", "joace", "lămpi", "limbi",
    "linii", "liste", "litri", "lucra", "lumea", "lungă", "lupte", "mâine", "mânca", "merge",
    "mergi", "mersi", "metri", "mieri", "mingi", "minți", "multă", "mulți", "munți", "muzee",
    "nasul", "noile", "nopți", "nunți", "ochii", "omizi", "orașe", "ouăle", "pâini", "părți",
    "patul", "perne", "pești", "piețe", "plăți", "poate", "pomii", "porți", "pumni", "punea",
    "punte", "râuri", "roate", "rupea", "săpun", "scări", "scrie", "spade", "spălă", "spune",
    "stați", "stele", "table", "tălpi", "tigri", "toate", "turme", "venea", "verzi", "vieți",
    "viței", "vorbă", "vulpi", "zarul", "zebre", "zicea"
];
if (typeof module !== 'undefined') module.exports = { PAROLE_CINQUE, PAROLE_CINQUE_EXTRA };
