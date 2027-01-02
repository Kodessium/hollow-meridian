// What the shadow maps of the lamps are made to, for the page and for the thread that draws them.
/** points along one side of a map */
export const MAP = 256;
/** how many points of the map a soft edge goes over: a whole number, else the points show in it as steps */
export const SOFT = 3;
/** the angle from the middle of that to its rim */
export const SPREAD = (SOFT + 1) / 2 * 1.3 * Math.sqrt(4 * Math.PI) / MAP;
