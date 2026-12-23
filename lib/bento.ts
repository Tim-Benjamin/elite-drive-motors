/**
 * Works out the size of each car tile so the grid has no empty gaps,
 * whatever number of cars there is.
 *   big   = large tile, small = one column, wide = extra columns with the photo beside the text
 */
export type Tile = { phone: "big" | "small"; desk: "big" | "small" | "wide"; span: string };
type Desk = [Tile["desk"], span: string];

const BIG: Desk = ["big", "xl:col-span-2 xl:row-span-2"];
const S: Desk = ["small", ""];
const W2: Desk = ["wide", "xl:col-span-2"];
const FULL: Desk = ["wide", "xl:col-span-full"];

/** Home page: 4 columns, up to 9 cars */
const FOUR: Desk[][] = [
  [], [FULL], [W2, W2], [BIG, W2, W2], [BIG, W2, S, S], [BIG, S, S, S, S], [BIG, W2, S, S, W2, W2],
  [BIG, S, S, S, S, W2, W2], [BIG, S, S, S, S, W2, S, S], [BIG, S, S, S, S, S, S, S, S],
];
/** Cars page: 3 columns, repeating every 6 cars */
const THREE_END: Desk[][] = [[], [FULL], [W2, S], [BIG, S, S], [W2, S, S, W2], [BIG, S, S, W2, S]];

export function bento(count: number, columns: 3 | 4): Tile[] {
  let desk: Desk[];
  if (columns === 4) desk = FOUR[Math.min(count, 9)];
  else {
    desk = [];
    for (let left = count; left > 0; left -= 6) desk.push(...(left >= 6 ? [BIG, S, S, S, S, S] : THREE_END[left]));
  }
  // Phones have 2 columns: the first car is large, and so is the last one when it would be left alone.
  const phoneBig = (i: number) => count === 1 || (count > 2 && i === 0) || (count > 2 && count % 2 === 0 && i === count - 1);
  return desk.map(([d, span], i) => ({ phone: phoneBig(i) ? "big" : "small", desk: d, span: `${phoneBig(i) ? "col-span-2" : "col-span-1"} ${span || "xl:col-span-1"}` }));
}
