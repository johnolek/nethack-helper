// tiles64.png is in tile2bmp order, 40 tiles to a row
export const SHEET_COLUMNS = 40;

export function sheetColumn(tile: number): number {
  return tile % SHEET_COLUMNS;
}

export function sheetRow(tile: number): number {
  return Math.floor(tile / SHEET_COLUMNS);
}
