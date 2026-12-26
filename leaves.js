const wide = 256

export const paintLeaves = (gl) => {
const sheet = new OffscreenCanvas(wide * 2, wide * 2), pen = sheet.getContext('2d', { willReadFrequently: true })
let seed = 7
const roll = () => (seed = seed * 16807 % 2147483647) / 2147483647
const leaf = (x, y, long, thin, turn, light) => {
pen.fillStyle = `rgb(${light},${light},${light})`
pen.beginPath(); pen.moveTo(x - Math.cos(turn) * long, y - Math.sin(turn) * long)
for (const side of [1, -1]) pen.quadraticCurveTo(x - Math.sin(turn) * thin * side * 2, y + Math.cos(turn) * thin * side * 2, x + Math.cos(turn) * long * side, y + Math.sin(turn) * long * side)
pen.fill()
}
for (const variant of [0, 1, 2]) {
const left = variant % 2 * wide, top = Math.floor(variant / 2) * wide
const clumps = [0, 1, 2, 3, 4].map((i) => { const a = i * 1.5708 + variant * .7 + roll() * .6, far = i < 4 ? .2 + roll() * .07 : 0; return [left + wide * (.5 + Math.cos(a) * far), top + wide * (.5 + Math.sin(a) * far)] })
for (const [layer, count] of [[0, 34], [1, 26], [2, 14]]) for (const [cx, cy] of clumps) for (let i = 0; i < count; i++) {
const a = roll() * Math.PI * 2, far = Math.sqrt(roll()) * wide * (.19 - layer * .035), x = cx + Math.cos(a) * far - layer * 3, y = cy + Math.sin(a) * far - layer * 6
leaf(x, y, wide * (.052 + .022 * roll()), wide * (.024 + .01 * roll()), a + (roll() - .5) * 1.4, Math.round(104 + layer * 34 + 44 * roll()))
}
}
for (let i = 0; i < 230; i++) {
const down = roll(), side = (roll() - .5) * (.22 + .72 * down), x = wide * (1.5 + side), y = wide * (1.08 + .76 * down + .1 * Math.abs(side))
leaf(x, y, wide * (.05 + .025 * roll()), wide * .013, Math.PI / 2 - side * 2.2 + (roll() - .5) * .7, Math.round(115 + 70 * roll() + 60 * (1 - down)))
}
const image = pen.getImageData(0, 0, wide * 2, wide * 2), data = image.data
for (let i = 0; i < data.length; i += 4) if (data[i + 3] < 8) data[i] = data[i + 1] = data[i + 2] = 150
gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide * 2, wide * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer))
gl.generateMipmap(gl.TEXTURE_2D)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
}
