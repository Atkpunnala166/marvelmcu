// Dynamic MCU Movie Poster SVG Generator
const PosterGenerator = {
  // SVG Icon definitions for each movie symbol
  getSymbolSVG: function(symbol, color1, color2) {
    var c1 = color1 || "#ffffff";
    var c2 = color2 || "#ffd166";
    switch (symbol) {
      case "ARC_REACTOR":
      case "ARC_REACTOR_V2":
        return '<circle cx="100" cy="100" r="55" fill="none" stroke="' + c1 + '" stroke-width="6"/>' +
               '<circle cx="100" cy="100" r="34" fill="' + c2 + '" opacity="0.85"/>' +
               '<path d="M100 25 L100 175 M25 100 L175 100 M48 48 L152 152 M152 48 L48 152" stroke="' + c1 + '" stroke-width="4" opacity="0.7"/>' +
               '<circle cx="100" cy="100" r="18" fill="#ffffff"/>';
      case "HULK_FIST":
        return '<path d="M65 55 C65 35, 135 35, 135 55 L135 115 C135 135, 65 135, 65 115 Z" fill="' + c1 + '"/>' +
               '<path d="M55 80 H145 V135 H55 Z" fill="' + c2 + '" opacity="0.75"/>' +
               '<circle cx="100" cy="95" r="28" fill="#52b788"/>';
      case "HAMMER":
        return '<rect x="65" y="45" width="70" height="46" rx="5" fill="' + c1 + '"/>' +
               '<rect x="94" y="90" width="12" height="75" rx="3" fill="' + c2 + '"/>' +
               '<path d="M60 52 L65 45 V91 L60 84 Z M140 52 L135 45 V91 L140 84 Z" fill="#90e0ef"/>';
      case "SHIELD":
      case "SAM_CAP_SHIELD":
      case "DIVIDED_SHIELD":
        return '<circle cx="100" cy="100" r="68" fill="#e63946"/>' +
               '<circle cx="100" cy="100" r="52" fill="#ffffff"/>' +
               '<circle cx="100" cy="100" r="36" fill="#1d3557"/>' +
               '<polygon points="100,68 109,90 132,90 114,103 121,125 100,112 79,125 86,103 68,90 91,90" fill="#ffffff"/>';
      case "AVENGERS_A":
      case "NANO_GAUNTLET":
        return '<circle cx="100" cy="100" r="68" fill="none" stroke="' + c2 + '" stroke-width="8"/>' +
               '<path d="M100 32 L52 148 H76 L90 118 H115 L100 32 Z" fill="' + c1 + '"/>' +
               '<path d="M93 102 L100 75 L107 102 Z" fill="#000000"/>' +
               '<path d="M125 110 L162 148" stroke="' + c2 + '" stroke-width="12" stroke-linecap="round"/>';
      case "EYE_AGAMOTTO":
      case "DARKHOLD_STAR":
        return '<path d="M35 100 Q100 35 165 100 Q100 165 35 100 Z" fill="none" stroke="' + c1 + '" stroke-width="7"/>' +
               '<circle cx="100" cy="100" r="32" fill="' + c2 + '"/>' +
               '<circle cx="100" cy="100" r="16" fill="#52b788"/>';
      case "ORB":
      case "BABY_GROOT":
      case "ROCKET_PAW":
        return '<circle cx="100" cy="100" r="58" fill="url(#orbGrad)" stroke="' + c1 + '" stroke-width="5"/>' +
               '<path d="M68 100 A32 32 0 0 0 132 100 A32 32 0 0 0 68 100" fill="none" stroke="' + c2 + '" stroke-width="5"/>';
      case "SPIDER_EMBLEM":
      case "MULTIVERSE_SPIDER":
      case "SPIDER_V4":
      case "EDITH_GLASSES":
        return '<ellipse cx="100" cy="105" rx="15" ry="24" fill="' + c1 + '"/>' +
               '<circle cx="100" cy="76" r="11" fill="' + c1 + '"/>' +
               '<path d="M88 74 Q55 48 35 58 M112 74 Q145 48 165 58 M86 95 Q48 90 32 110 M114 95 Q152 90 168 110 M88 115 Q55 142 40 168 M112 115 Q145 142 160 168" fill="none" stroke="' + c1 + '" stroke-width="5.5" stroke-linecap="round"/>';
      case "INFINITY_GAUNTLET":
        return '<path d="M68 142 L68 88 L85 58 L115 58 L132 88 L132 142 Z" fill="' + c2 + '"/>' +
               '<circle cx="78" cy="68" r="7" fill="#e63946"/>' +
               '<circle cx="93" cy="63" r="7" fill="#48cae4"/>' +
               '<circle cx="107" cy="63" r="7" fill="#7209b7"/>' +
               '<circle cx="122" cy="68" r="7" fill="#ffb703"/>' +
               '<circle cx="100" cy="100" r="14" fill="#52b788"/>';
      case "BLACK_PANTHER_MASK":
      case "TALOKAN_SPEAR":
        return '<path d="M58 48 Q100 28 142 48 Q164 100 132 152 Q100 172 68 152 Q36 100 58 48 Z" fill="' + c1 + '"/>' +
               '<polygon points="72,78 95,95 68,105" fill="' + c2 + '"/>' +
               '<polygon points="128,78 105,95 132,105" fill="' + c2 + '"/>' +
               '<path d="M100 110 L100 148 M84 138 L116 138" stroke="' + c2 + '" stroke-width="3.5"/>';
      case "MARVEL_STAR":
      case "QUANTUM_BAND":
        return '<polygon points="100,25 118,75 172,75 128,108 145,162 100,128 55,162 72,108 28,75 82,75" fill="' + c2 + '" stroke="' + c1 + '" stroke-width="3.5"/>' +
               '<circle cx="100" cy="100" r="22" fill="' + c1 + '"/>';
      case "DEADPOOL_WOLVERINE":
        return '<circle cx="100" cy="100" r="58" fill="#e63946" stroke="#ffffff" stroke-width="6"/>' +
               '<path d="M100 42 V158" stroke="#ffffff" stroke-width="6"/>' +
               '<path d="M62 72 Q84 95 62 118 Z" fill="#000000"/>' +
               '<path d="M138 72 Q116 95 138 118 Z" fill="#000000"/>' +
               '<circle cx="74" cy="95" r="5.5" fill="#ffffff"/>' +
               '<circle cx="126" cy="95" r="5.5" fill="#ffffff"/>';
      case "FANTASTIC_FOUR":
        return '<circle cx="100" cy="100" r="62" fill="#0077b6" stroke="' + c2 + '" stroke-width="7"/>' +
               '<path d="M112 48 V152 M112 48 L62 118 H138" stroke="#ffffff" stroke-width="14" stroke-linecap="square"/>';
      case "DOCTOR_DOOM_MASK":
      case "SECRET_WARS_LOGO":
        return '<path d="M58 42 H142 V120 Q142 162 100 168 Q58 162 58 120 Z" fill="#55a630"/>' +
               '<rect x="70" y="72" width="24" height="16" rx="3" fill="#000000"/>' +
               '<rect x="106" y="72" width="24" height="16" rx="3" fill="#000000"/>' +
               '<path d="M82 115 L118 115 M88 132 H112" stroke="#000000" stroke-width="4.5"/>';
      case "VISION_MIND":
        return '<polygon points="100,45 125,100 100,155 75,100" fill="' + c2 + '" stroke="' + c1 + '" stroke-width="5"/>' +
               '<circle cx="100" cy="100" r="16" fill="#ffd166"/>';
      default:
        return '<circle cx="100" cy="100" r="58" fill="none" stroke="' + c1 + '" stroke-width="6"/>' +
               '<polygon points="100,45 116,82 152,82 122,105 136,142 100,120 64,142 78,105 48,82 84,82" fill="' + c2 + '"/>';
    }
  },

  // Generates Base64 encoded SVG Data URL for maximum browser compatibility
  createPosterDataURL: function(movie) {
    var bg1 = movie.themeColor || "#1e1e24";
    var bg2 = "#06070a";
    var accent = movie.accentColor || "#ffd166";
    var symbolSVG = this.getSymbolSVG(movie.iconSymbol, "#ffffff", accent);
    var releaseYear = movie.releaseDate ? (movie.releaseDate.split(", ")[1] || movie.releaseDate.slice(-4)) : "";
    var titleText = this.escapeXML(movie.title.length > 25 ? movie.title.substring(0, 23) + "..." : movie.title);
    var directorText = this.escapeXML(movie.director.toUpperCase());
    var phaseText = movie.phase.toUpperCase();
    var ratingText = movie.rating.split('/')[0];

    var svgString = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480">' +
      '<defs>' +
        '<linearGradient id="bgGrad_' + movie.id + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + bg1 + '"/>' +
          '<stop offset="65%" stop-color="' + bg2 + '"/>' +
          '<stop offset="100%" stop-color="#000000"/>' +
        '</linearGradient>' +
        '<linearGradient id="orbGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#7209b7"/>' +
          '<stop offset="100%" stop-color="#f72585"/>' +
        '</linearGradient>' +
        '<radialGradient id="glowGrad_' + movie.id + '" cx="50%" cy="40%" r="50%">' +
          '<stop offset="0%" stop-color="' + accent + '" stop-opacity="0.4"/>' +
          '<stop offset="100%" stop-color="' + bg1 + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<pattern id="grid_' + movie.id + '" width="20" height="20" patternUnits="userSpaceOnUse">' +
          '<path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff" stroke-width="0.5" opacity="0.08"/>' +
        '</pattern>' +
      '</defs>' +

      '<rect width="320" height="480" fill="url(#bgGrad_' + movie.id + ')"/>' +
      '<rect width="320" height="480" fill="url(#grid_' + movie.id + ')"/>' +
      '<circle cx="160" cy="190" r="145" fill="url(#glowGrad_' + movie.id + ')"/>' +

      '<rect x="18" y="20" width="284" height="28" rx="4" fill="#ffffff" opacity="0.08"/>' +
      '<rect x="18" y="20" width="284" height="28" rx="4" fill="none" stroke="' + accent + '" stroke-width="1.2" opacity="0.6"/>' +
      '<text x="30" y="38" fill="' + accent + '" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="1.5">' + phaseText + '</text>' +
      '<text x="290" y="38" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="600" text-anchor="end" opacity="0.9">#' + movie.releaseOrder + '</text>' +

      '<g transform="translate(60, 90)">' + symbolSVG + '</g>' +

      '<circle cx="160" cy="190" r="88" fill="none" stroke="' + accent + '" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.45"/>' +
      '<circle cx="160" cy="190" r="98" fill="none" stroke="#ffffff" stroke-width="0.75" opacity="0.25"/>' +

      '<rect x="15" y="305" width="290" height="158" rx="8" fill="#090a0f" opacity="0.9"/>' +
      '<rect x="15" y="305" width="290" height="158" rx="8" fill="none" stroke="' + accent + '" stroke-width="1.2" opacity="0.45"/>' +

      '<text x="160" y="342" fill="#ffffff" font-family="sans-serif" font-size="17" font-weight="800" text-anchor="middle" letter-spacing="0.5">' + titleText + '</text>' +
      '<text x="160" y="365" fill="' + accent + '" font-family="sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" letter-spacing="1">DIRECTED BY ' + directorText + '</text>' +

      '<line x1="35" y1="382" x2="285" y2="382" stroke="#ffffff" opacity="0.18"/>' +
      
      '<text x="40" y="402" fill="#ffffff" font-family="sans-serif" font-size="10" opacity="0.7">YEAR</text>' +
      '<text x="40" y="422" fill="#ffffff" font-family="sans-serif" font-size="13" font-weight="700">' + releaseYear + '</text>' +

      '<text x="160" y="402" fill="#ffffff" font-family="sans-serif" font-size="10" text-anchor="middle" opacity="0.7">RUNTIME</text>' +
      '<text x="160" y="422" fill="' + accent + '" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle">' + movie.duration + '</text>' +

      '<text x="280" y="402" fill="#ffffff" font-family="sans-serif" font-size="10" text-anchor="end" opacity="0.7">IMDb</text>' +
      '<text x="280" y="422" fill="#ffd166" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="end">&#9733; ' + ratingText + '</text>' +

      '<rect x="95" y="438" width="130" height="18" fill="#e63946" rx="2"/>' +
      '<text x="160" y="451" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" letter-spacing="1.5">MARVEL STUDIOS</text>' +
    '</svg>';

    try {
      return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgString)));
    } catch (e) {
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString);
    }
  },

  escapeXML: function(str) {
    if (!str) return "";
    return str.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
      }
    });
  }
};
