/**
 * The home greeting on a holiday (v0.897, owner): in place of Morning,
 * Afternoon or Evening, the day's own greeting and icon, for holidays turned
 * on in Admin → Calendar. A holiday can have the owner's own picture in place
 * of the drawn icon (Admin → Calendar → Holidays). Pure: client-safe.
 *
 * Icons are one SVG path each (24 × 24, stroked, no fill) so the web and the
 * app draw the same lines from the same data.
 */

const c = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const e = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
const star = (x: number, y: number) =>
  `M${x} ${y - 1}l.4 1 1 .1-.8.7.2 1-.8-.6-.8.6.2-1-.8-.7 1-.1z`;

export const HOLIDAY_ICONS: Record<string, string> = {
  fireworks: `M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8${c(12, 12, 1.2)}`,
  heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  shamrock: `${c(12, 7.5, 3.2)}${c(7.8, 12.3, 3.2)}${c(16.2, 12.3, 3.2)}M12 12.5c0 3 .5 6 2.5 8.5`,
  palm: "M5 21C9 15 13 9 19 3M8.5 16.5l-4-1M10.5 13.5l-4.5-2M12.7 10.6l-4.2-3M15 7.8l-3-4M9.3 15.6l1.2 4M11.6 12.4l2.4 4M13.8 9.4l3.4 3.4M16 6.6l3.6 2",
  tomb: `M2 20h20M4 20v-5a6 6 0 0 1 12 0v5M8 20v-3.5a2 2 0 0 1 4 0V20${c(19, 16.5, 3.5)}`,
  maracas: `${c(7.5, 7, 3.5)}M9 10.5l3 9.5${c(16.5, 7, 3.5)}M15 10.5L12 20`,
  flower: `${c(12, 8, 2)}${c(12, 4.3, 1.9)}${c(15.5, 6.9, 1.9)}${c(14.2, 11, 1.9)}${c(9.8, 11, 1.9)}${c(8.5, 6.9, 1.9)}M12 13v8M12 18c-2.5 0-4-1.5-4.5-3M12 17c2 0 3.5-1 4-2.5`,
  necktie: "M9.5 3h5l-1.2 3h-2.6zM10.8 6L9 16l3 4.5 3-4.5-1.8-10",
  july: "M5 21V4M5 5c3-1.5 5 1.5 8 0v7c-3 1.5-5-1.5-8 0M18 3v2M18 9v2M15 7h-1M22 7h-1M16 5l.8.8M20 5l-.8.8M16 9l.8-.8M20 9l-.8-.8",
  pumpkin: `M12 6c-1-1.5-.5-3 1-3.5${e(12, 13.5, 8.5, 7)}M12 6.5c-2 2-2 12 0 14M12 6.5c2 2 2 12 0 14M7.5 11l1.5-1.5 1.5 1.5zM13.5 11l1.5-1.5 1.5 1.5zM8 15.5c1.5 1.5 6.5 1.5 8 0l-1.5.8-1.2-.8-1.3.8-1.3-.8-1.2.8z`,
  cake: "M4 21h16M5 21v-8h14v8M5 16c2 1.5 4 1.5 7 0s5-1.5 7 0M12 13v-2M12 3.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z",
  // A live turkey (owner): its tail fanned behind, head up, on two legs.
  turkey: `M13 13.5C12 9 13.5 4.5 17 3.5c1.2 2 2.5 2.2 3.5 3.5-.2 1.5.5 2.5.5 4-1 .8-1.2 2-1.6 3.2M14.5 12.5l2-8M15.5 13l4-5.5M16.2 13.8l4.3-2.8M5.5 15.5c0-3 2.5-5 6-5s7 1.8 7 4.8-3 5.2-6.5 5.2-6.5-2-6.5-5zM10 14c1.5-.5 3.5 0 4.5 1.5M7.5 12C6.6 10.5 6.2 8.5 6.5 6.8${c(6.3, 5.6, 1.3)}M5 5.5l-1.3.6 1.3.5M5.6 6.8c-.6.8-.5 2 .2 2.5M10.5 20.4v1.6M13.5 20.4v1.6M9.5 22h2M12.5 22h2`,
  candle: "M9 21V10h6v11zM12 10V8.5M12 3c1.5 1.8 1.8 3 0 5-1.8-2-1.5-3.2 0-5z",
  tree: "M12 3.5l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3zM12 9l-4.5 5h2.5l-4 5h12l-4-5h2.5zM12 19v2.5",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  flag: "M5 21V3M5 4c4-2 7 2 14 0v9c-7 2-10-2-14 0M5 7c4-2 7 2 14 0M5 10c4-2 7 2 14 0",
  hardhat: "M3 17h18M5 17v-2a7 7 0 0 1 14 0v2M10 8.3V6h4v2.3M12 8v4",
  ship: "M3 17h18l-2.5 4h-13zM12 3v14M12 4l6 10h-6M12 6l-5 8h5",
  foldedflag: `M3 18L12 5l9 13z${star(9, 15.4)}${star(12, 10.4)}${star(15, 15.4)}`,
  beams: `M2 21h20M8 21l-1.2-17h2.4L9 21M15 21l-.2-17h2.4L16 21${c(4, 5, 0.4)}${c(20, 7, 0.4)}${c(12, 4, 0.4)}${c(20, 3, 0.4)}`,
  cross: "M12 3v18M7 8h10",
};

/** A holiday's greeting ({name}: the person's name) and icon. A holiday not
 *  listed keeps the usual greeting. `icon` alone (no text): the usual
 *  greeting with the icon. */
export const HOLIDAY_GREETINGS: Record<string, { text?: string; icon?: string }> = {
  new_year: { text: "Happy New Year, {name}!", icon: "fireworks" },
  mlk: { text: "Happy MLK Day, {name}", icon: "flag" },
  valentines: { text: "Happy Valentine's Day, {name}!", icon: "heart" },
  presidents: { text: "Happy Presidents' Day, {name}", icon: "flag" },
  texas_independence: { text: "Happy Texas Independence Day, {name}!", icon: "star" },
  st_patricks: { text: "Happy St. Patrick's Day, {name}!", icon: "shamrock" },
  palm_sunday: { text: "Blessed Palm Sunday, {name}", icon: "palm" },
  good_friday: { icon: "cross" },
  easter: { text: "He is risen! Happy Easter, {name}!", icon: "tomb" },
  san_jacinto: { text: "Happy San Jacinto Day, {name}", icon: "star" },
  cinco_de_mayo: { text: "Happy Cinco de Mayo, {name}!", icon: "maracas" },
  mothers: { text: "Happy Mother's Day, {name}!", icon: "flower" },
  memorial: { text: "Remembering the fallen today, {name}", icon: "foldedflag" },
  flag_day: { text: "Happy Flag Day, {name}", icon: "flag" },
  juneteenth: { text: "Happy Juneteenth, {name}", icon: "flag" },
  fathers: { text: "Happy Father's Day, {name}!", icon: "necktie" },
  independence: { text: "Happy Fourth of July, {name}!", icon: "july" },
  labor: { text: "Happy Labor Day, {name}", icon: "hardhat" },
  patriot_day: { text: "We remember, {name}", icon: "beams" },
  columbus: { text: "Happy Columbus Day, {name}", icon: "ship" },
  halloween: { text: "Happy Halloween, {name}!", icon: "pumpkin" },
  marine_corps_birthday: { text: "Happy birthday, Marines! Semper Fi, {name}", icon: "cake" },
  veterans: { text: "Happy Veterans Day, {name}", icon: "flag" },
  thanksgiving: { text: "Happy Thanksgiving, {name}!", icon: "turkey" },
  day_after_thanksgiving: { text: "Enjoy the long weekend, {name}" },
  christmas_eve: { text: "Merry Christmas Eve, {name}!", icon: "candle" },
  christmas: { text: "Merry Christmas, {name}!", icon: "tree" },
  nye: { text: "Happy New Year's Eve, {name}!", icon: "fireworks" },
};

/** What the home card shows on a holiday: the greeting (null: the usual one),
 *  the icon's path (null: none), and the owner's picture if there is one. */
export type HolidayGreeting = { key: string; label: string; text: string | null; icon: string | null; image: string | null };

export function greetingText(g: HolidayGreeting | null, name: string, usual: string): string {
  return g?.text ? g.text.replace("{name}", name) : `${usual}, ${name}`;
}
