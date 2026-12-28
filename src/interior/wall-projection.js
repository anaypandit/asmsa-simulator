// Miller cylindrical projection with a ruled margin around the sheet.
const r = Math.PI / 180
const v = (lat) => 1.25 * Math.asinh(Math.tan(0.8 * lat * r))
export const project = ([x, y]) => [576 + x * 3, 394 - (331 * v(y)) / v(90)]
