// How wide the handwriting is. The numbers are the widths of the letters of Shantell Sans from the space to the tilde,
// in thousandths of the size of the writing, measured in a browser: once thin (400) and once bold (700).
// The board uses them to put a picture beside a word and to keep words off a line. It never asks the page.

const THIN = [341, 274, 445, 950, 700, 924, 623, 263, 437, 408, 487, 700, 252, 483, 257, 355, 700, 417, 700, 700, 700, 613, 700, 700, 700, 700, 280, 280, 700, 700, 700, 462, 863, 726, 590, 613, 660, 626, 566, 755, 732, 551, 597, 646, 552, 959, 763, 720, 581, 722, 687, 555, 617, 668, 675, 959, 644, 604, 607, 464, 355, 465, 610, 700, 358, 622, 589, 504, 634, 566, 363, 614, 625, 284, 266, 574, 301, 862, 612, 606, 562, 583, 474, 495, 437, 578, 555, 869, 521, 575, 607, 520, 288, 521, 700];
const BOLD = [344, 300, 522, 991, 700, 977, 690, 277, 483, 473, 509, 700, 304, 519, 311, 430, 700, 455, 700, 700, 700, 625, 700, 700, 700, 700, 310, 308, 700, 700, 700, 521, 909, 767, 622, 614, 706, 664, 587, 802, 719, 561, 635, 682, 540, 1027, 792, 740, 627, 768, 739, 572, 623, 684, 704, 994, 665, 620, 639, 501, 430, 501, 610, 700, 352, 683, 624, 530, 690, 600, 403, 649, 669, 306, 292, 652, 347, 911, 665, 650, 598, 627, 537, 527, 486, 636, 608, 905, 572, 611, 621, 545, 334, 545, 700];

/** The width of a piece of writing, in the units of the drawing. */
export function widthOf(text: string, size: number, weight = 500): number {
  const bold = Math.min(1, Math.max(0, (weight - 400) / 300));
  let sum = 0;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at) - 32;
    const thin = THIN[code] ?? 620;
    sum += thin + ((BOLD[code] ?? 640) - thin) * bold;
  }
  return Math.round((sum * size) / 100) / 10;
}

/** The widest line of several. */
export const widest = (lines: string[], size: number, weight = 500): number => Math.max(0, ...lines.map((each) => widthOf(each, size, weight)));
