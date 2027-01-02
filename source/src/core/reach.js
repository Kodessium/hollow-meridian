/** How long a step of two, three or four numbers is. Math.hypot takes care of numbers near the limits of what a computer can hold, costs several times as much and leaves rubbish behind: it is for what is done once, this for what is done a thousand times in a picture. */
export const reach = (a, b, c = 0, d = 0) => Math.sqrt(a * a + b * b + c * c + d * d);
