(function (global) {
  var PHOTOS = {
    Usai: "usai.webp",
    Cabula: "Cabula.webp",
    Cabras: "Cabras.webp",
    Cadeddu: "Cadeddu.webp",
    Canu: "Canu.webp",
    CartaGabriele: "gabrielecarta.webp",
    Carta: "brunocarta.webp",
    Corona: "corona.webp",
    Diana: "diana.webp",
    Oppo: "oppo.webp",
    Paderi: "paderi.webp",
    Pibi: "pibi.webp",
    Picciau: "picciau.webp",
    Pintor: "pintor.webp",
    Pitzalis: "pitzalis.webp",
    Salfi: "salfi.webp",
    Spiga: "spiga.webp",
    Trincas: "Trincas.webp",
    Fornero: "fornero.webp",
    Humaidan: "humaidan.webp",
    Maleddu: "maleddu.webp",
    Melis: "melis.webp",
    Monni: "monni.webp",
    Mirai: "mirai.webp",
    Onali: "onali.webp",
    Atzeni: "atzeni-20261217-0814.webp",
    Capitta: "capitta-20261217-0816.webp",
    Cherchi: "cherchi-20261217-0812.webp",
    Franceschi: "franceschi-20261217-0811.webp",
    Mangatia: "mangatia-20261217-0810.webp",
    Olla: "olla-20261215-1129.webp",
    Russo: "russo-20261217-0819.webp",
    Solinas: "solinas-20261217-0820.webp",
  };

  function isFemaleDoctor(display) {
    return /^(Dr\.ssa|Dott\.ssa|Op\.)(\s|$)/i.test(display || "");
  }

  function doctorPhotoSrc(surname, display, prefix) {
    prefix = prefix || "/assets/photos/";
    var file = PHOTOS[surname];
    if (file) return prefix + file;
    return prefix + (isFemaleDoctor(display) ? "generic_medic_female.png" : "generic_medic_male.png");
  }

  global.doctorPhotoSrc = doctorPhotoSrc;
  global.isFemaleDoctor = isFemaleDoctor;
})((typeof window !== "undefined" && window) || globalThis);
