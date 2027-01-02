// Shade and metal share one channel of a wall's picture: what is not metal has its shade from 0 to 112, metal from 143 to 255. The gap between keeps them apart: packing shifts a value by a few steps, and with the two side by side wood in full light was taken for metal and got dark blotches.
export const SHADE = 112, METAL = 143;
/** the byte for a shade (0 to 255) of something that is metal or not */ export const together = (shade, metal) => (metal > 128 ? METAL : 0) + (shade * SHADE / 255 + .5 | 0);
/** the way back, for the card. w: the channel as it is read, smoothstep and mix from three/tsl */ export const apart = (w, { smoothstep, mix }) => { const metal = smoothstep((SHADE + 8) / 255, (METAL - 8) / 255, w); return { metal, ao: mix(w, w.sub(METAL / 255), metal).mul(255 / SHADE).clamp(0, 1) }; };
/** the same for ground and bark, where nothing is metal */ export const shadeOf = w => w.mul(255 / SHADE).clamp(0, 1);
