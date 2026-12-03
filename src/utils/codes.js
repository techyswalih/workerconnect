export const CODE_LENGTH = 6;

const randomCode = () => {
  // crypto, not Math.random: codes must not be guessable
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 10 ** CODE_LENGTH;
  return String(n).padStart(CODE_LENGTH, "0");
};

/** One code to start the work, a different one to finish it. */
export function generateCodes() {
  const startCode = randomCode();
  let endCode = randomCode();
  while (endCode === startCode) endCode = randomCode();
  return { startCode, endCode };
}

/** Keeps only digits, at most CODE_LENGTH of them (for the input boxes). */
export const cleanCode = (value) => String(value).replace(/\D/g, "").slice(0, CODE_LENGTH);

export const isCode = (value) => new RegExp(`^\\d{${CODE_LENGTH}}$`).test(String(value));

/** 123456 -> "123 456" so it's easy to read aloud. */
export const spaced = (code) => `${code.slice(0, 3)} ${code.slice(3)}`;
