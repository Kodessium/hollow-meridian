// The browser's own translator (ANGLE, WebGL on Windows) turns a uniform block that holds nothing but one long list into a picture of its own.
// It does not count that picture against the sixteen a shader may read, and the whole graphics process dies when the sum is higher.
// A block with a second member is left as it is: so every such block gets one more row, and its buffer room for it.
const LONG = 50, ROW = 16, ALONE = /(uniform\s+\w+\s*\{\s*)((?:highp\s+)?\w+\s+(\w+)\[\s*(\d+)\s*\];)(\s*\})/g;
export function plainBlocks(gl) {
  const source = gl.shaderSource.bind(gl), data = gl.bufferData.bind(gl);
  gl.shaderSource = (s, text) => source(s, text.replace(ALONE, (all, head, list, name, n, tail) => +n < LONG ? all : `${head}${list} vec4 ${name}_end;${tail}`));
  gl.bufferData = (target, d, use, ...rest) => { const size = typeof d === 'number' ? d : d?.byteLength; if (target !== gl.UNIFORM_BUFFER || !(size >= LONG * ROW) || rest.length) return data(target, d, use, ...rest); data(target, size + ROW, use); if (d !== size) gl.bufferSubData(target, 0, d); };
}
