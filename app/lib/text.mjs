import { md5 } from "@noble/hashes/legacy.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
const md5Hex = (text) => bytesToHex(md5(utf8ToBytes(text)));
import { escapeText, decodeHTML } from "entities";
import punycode from "punycode/punycode.js";
export const methods = {
  encode: {
    base64: "Base64",
    url: "URL Encoding",
    hex: "Hexadecimal",
    binary: "Binary",
    html: "HTML Entities",
    ascii: "ASCII Codes",
    morse: "Morse Code",
    unicode: "Unicode Escape",
    punycode: "Punycode",
  },
  encrypt: {
    caesar: "Caesar Cipher",
    atbash: "Atbash Cipher",
    rot13: "ROT13",
    vigenere: "Vigenère Cipher",
    xor: "XOR Cipher",
    railfence: "Rail Fence Cipher",
    bacon: "Bacon Cipher",
    reverse: "Reverse Text",
  },
  hash: {
    md5: "MD5",
    sha1: "SHA-1",
    sha256: "SHA-256",
    sha384: "SHA-384",
    sha512: "SHA-512",
  },
};
const utf8 = (bytes) =>
  new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
    Uint8Array.from(bytes),
  );
export async function transform(mode, method, input, key = "") {
  const encode = mode === "encode",
    encrypt = mode === "encrypt";
  if (mode === "hash")
    return method === "md5"
      ? md5Hex(input)
      : bytesToHex(
          new Uint8Array(
            await crypto.subtle.digest(
              methods.hash[method],
              utf8ToBytes(input),
            ),
          ),
        );
  if (mode === "encrypt" || mode === "decrypt") {
    if (
      ["caesar", "railfence"].includes(method) &&
      (!/^\d+$/.test(key) ||
        +key < (method === "caesar" ? 1 : 2) ||
        +key > (method === "caesar" ? 25 : 64))
    )
      throw Error(
        method === "caesar"
          ? "Choose a shift from 1 to 25."
          : "Choose 2 to 64 rails.",
      );
    if (method === "vigenere" && !/^[A-Za-z]+$/.test(key))
      throw Error("Enter a key using letters A–Z.");
    if (method === "xor" && !key) throw Error("Enter a key.");

    if (method === "caesar") {
      const shift = parseInt(key) || 3;
      return caesarCipher(input, mode === "encrypt" ? shift : -shift);
    } else if (method === "atbash") {
      return atbashCipher(input);
    } else if (method === "rot13") {
      return caesarCipher(input, mode === "encrypt" ? 13 : -13);
    } else if (method === "vigenere") {
      return vigenereCipher(input, key, mode === "encrypt");
    } else if (method === "xor") {
      return xorCipher(input, key, mode === "encrypt");
    } else if (method === "railfence") {
      const rails = parseInt(key) || 3;
      return railFenceCipher(Array.from(input), rails, mode === "encrypt");
    } else if (method === "bacon") {
      return baconCipher(input, mode === "encrypt");
    } else if (method === "reverse") {
      return Array.from(input).reverse().join("");
    }
  }
  switch (method) {
    case "base64":
      return encode
        ? btoa(
            Array.from(utf8ToBytes(input), (x) => String.fromCharCode(x)).join(
              "",
            ),
          )
        : utf8(Array.from(atob(input), (x) => x.charCodeAt(0)));
    case "url":
      return encode ? encodeURIComponent(input) : decodeURIComponent(input);
    case "html":
      return encode ? escapeText(input) : decodeHTML(input);
    case "punycode":
      return encode ? punycode.toASCII(input) : punycode.toUnicode(input);
    case "morse":
      return morseCode(input, encode);
    case "unicode":
      return encode
        ? input
            .split("")
            .map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
            .join("")
        : input.replace(/\\u([0-9a-f]{4})/gi, (_, hex) =>
            String.fromCharCode(parseInt(hex, 16)),
          );
    case "ascii":
      if (encode)
        return input
          .split("")
          .map((c) => c.charCodeAt(0))
          .join(" ");
      return input
        .trim()
        .split(/\s+/)
        .map((n) => {
          if (!/^\d+$/.test(n) || +n > 65535)
            throw Error("Use space-separated character codes.");
          return String.fromCharCode(+n);
        })
        .join("");
    case "hex":
    case "binary": {
      const binary = method === "binary",
        size = binary ? 8 : 2,
        base = binary ? 2 : 16;
      if (encode)
        return Array.from(utf8ToBytes(input), (n) =>
          n.toString(base).padStart(size, "0"),
        ).join(" ");
      const raw = input.replace(/\s/g, "");
      if (raw.length % size || !(binary ? /^[01]+$/ : /^[0-9a-f]+$/i).test(raw))
        throw Error(
          "Enter complete " + (binary ? "8-bit groups." : "hexadecimal pairs."),
        );
      return utf8(
        raw.match(binary ? /.{8}/g : /.{2}/g).map((n) => parseInt(n, base)),
      );
    }
    default:
      throw Error("Choose a method.");
  }
}
function caesarCipher(text, shift) {
  return text
    .split("")
    .map((char) => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const base = code >= 65 && code <= 90 ? 65 : 97;
        return String.fromCharCode(((code - base + shift + 26) % 26) + base);
      }
      return char;
    })
    .join("");
}

function atbashCipher(text) {
  return text
    .split("")
    .map((char) => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const base = code >= 65 && code <= 90 ? 65 : 97;
        const offset = code - base;
        return String.fromCharCode(25 - offset + base);
      }
      return char;
    })
    .join("");
}

function vigenereCipher(text, key, encrypt) {
  if (!key) return text;
  key = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!key) return text;

  let keyIndex = 0;
  return text
    .split("")
    .map((char) => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const base = code >= 65 && code <= 90 ? 65 : 97;
        const offset = code - base;
        const keyOffset = key.charCodeAt(keyIndex % key.length) - 65;
        const newOffset = encrypt
          ? (offset + keyOffset) % 26
          : (offset - keyOffset + 26) % 26;
        keyIndex++;
        return String.fromCharCode(newOffset + base);
      }
      return char;
    })
    .join("");
}

function xorCipher(text, key, encrypt) {
  if (!key) return text;
  let keyIndex = 0;
  return text
    .split("")
    .map((char) => {
      const keyChar = key.charCodeAt(keyIndex % key.length);
      const result = char.charCodeAt(0) ^ keyChar;
      keyIndex++;
      return String.fromCharCode(result);
    })
    .join("");
}

function railFenceCipher(text, rails, encrypt) {
  if (rails < 2) return text;

  if (encrypt) {
    const fence = Array(rails)
      .fill(null)
      .map(() => []);
    let rail = 0;
    let direction = 1;

    for (let i = 0; i < text.length; i++) {
      fence[rail].push(text[i]);
      rail += direction;
      if (rail === 0 || rail === rails - 1) direction = -direction;
    }

    return fence.flat().join("");
  } else {
    const pattern = [];
    let rail = 0;
    let direction = 1;

    for (let i = 0; i < text.length; i++) {
      pattern.push(rail);
      rail += direction;
      if (rail === 0 || rail === rails - 1) direction = -direction;
    }

    const fence = Array(rails)
      .fill(null)
      .map(() => []);
    let index = 0;

    for (let r = 0; r < rails; r++) {
      for (let i = 0; i < pattern.length; i++) {
        if (pattern[i] === r) {
          fence[r].push(text[index++]);
        }
      }
    }

    let result = "";
    rail = 0;
    direction = 1;
    const indices = Array(rails).fill(0);

    for (let i = 0; i < text.length; i++) {
      result += fence[rail][indices[rail]++];
      rail += direction;
      if (rail === 0 || rail === rails - 1) direction = -direction;
    }

    return result;
  }
}

function baconCipher(text, encrypt) {
  const baconMap = {
    A: "AAAAA",
    B: "AAAAB",
    C: "AAABA",
    D: "AAABB",
    E: "AABAA",
    F: "AABAB",
    G: "AABBA",
    H: "AABBB",
    I: "ABAAA",
    J: "ABAAB",
    K: "ABABA",
    L: "ABABB",
    M: "ABBAA",
    N: "ABBAB",
    O: "ABBBA",
    P: "ABBBB",
    Q: "BAAAA",
    R: "BAAAB",
    S: "BAABA",
    T: "BAABB",
    U: "BABAA",
    V: "BABAB",
    W: "BABBA",
    X: "BABBB",
    Y: "BBAAA",
    Z: "BBAAB",
  };

  if (encrypt) {
    return text
      .toUpperCase()
      .split("")
      .map((char) => {
        if (char.match(/[A-Z]/)) {
          return baconMap[char] || char;
        }
        return char === " " ? "/" : char;
      })
      .join(" ");
  } else {
    const reverseMap = {};
    for (const [char, code] of Object.entries(baconMap)) {
      reverseMap[code] = char;
    }

    return text
      .split(/\s+/)
      .map((code) => {
        return reverseMap[code] || (code === "/" ? " " : code);
      })
      .join("");
  }
}

function morseCode(text, encode) {
  const morseMap = {
    A: ".-",
    B: "-...",
    C: "-.-.",
    D: "-..",
    E: ".",
    F: "..-.",
    G: "--.",
    H: "....",
    I: "..",
    J: ".---",
    K: "-.-",
    L: ".-..",
    M: "--",
    N: "-.",
    O: "---",
    P: ".--.",
    Q: "--.-",
    R: ".-.",
    S: "...",
    T: "-",
    U: "..-",
    V: "...-",
    W: ".--",
    X: "-..-",
    Y: "-.--",
    Z: "--..",
    0: "-----",
    1: ".----",
    2: "..---",
    3: "...--",
    4: "....-",
    5: ".....",
    6: "-....",
    7: "--...",
    8: "---..",
    9: "----.",
    ".": ".-.-.-",
    ",": "--..--",
    "?": "..--..",
    "'": ".----.",
    "!": "-.-.--",
    "/": "-..-.",
    "(": "-.--.",
    ")": "-.--.-",
    "&": ".-...",
    ":": "---...",
    ";": "-.-.-.",
    "=": "-...-",
    "+": ".-.-.",
    "-": "-....-",
    _: "..--.-",
    '"': ".-..-.",
    $: "...-..-",
    "@": ".--.-.",
  };

  if (encode) {
    return text
      .toUpperCase()
      .split("")
      .map((char) => {
        if (char === " ") return "/";
        return morseMap[char] || char;
      })
      .join(" ");
  } else {
    const reverseMap = {};
    for (const [char, code] of Object.entries(morseMap)) {
      reverseMap[code] = char;
    }

    return text
      .split(" ")
      .map((code) => {
        if (code === "/") return " ";
        return reverseMap[code] || code;
      })
      .join("");
  }
}
