/**
 * The home greeting on a holiday (v0.897, owner): in place of Morning,
 * Afternoon or Evening, the day's own greeting, for holidays turned on in
 * Admin → Calendar. No icons (0.897.1, owner). Pure: client-safe.
 */

/** A holiday's greeting ({name}: the person's name). A holiday not listed
 *  keeps the usual greeting. */
export const HOLIDAY_GREETINGS: Record<string, { text: string }> = {
  new_year: { text: "Happy New Year, {name}!" },
  mlk: { text: "Happy MLK Day, {name}" },
  valentines: { text: "Happy Valentine's Day, {name}!" },
  presidents: { text: "Happy Presidents' Day, {name}" },
  texas_independence: { text: "Happy Texas Independence Day, {name}!" },
  st_patricks: { text: "Happy St. Patrick's Day, {name}!" },
  palm_sunday: { text: "Blessed Palm Sunday, {name}" },
  easter: { text: "He is risen! Happy Easter, {name}!" },
  san_jacinto: { text: "Happy San Jacinto Day, {name}" },
  cinco_de_mayo: { text: "Happy Cinco de Mayo, {name}!" },
  mothers: { text: "Happy Mother's Day, {name}!" },
  memorial: { text: "Remembering the fallen today, {name}" },
  flag_day: { text: "Happy Flag Day, {name}" },
  juneteenth: { text: "Happy Juneteenth, {name}" },
  fathers: { text: "Happy Father's Day, {name}!" },
  independence: { text: "Happy Fourth of July, {name}!" },
  labor: { text: "Happy Labor Day, {name}" },
  patriot_day: { text: "We remember, {name}" },
  columbus: { text: "Happy Columbus Day, {name}" },
  halloween: { text: "Happy Halloween, {name}!" },
  marine_corps_birthday: { text: "Happy birthday, Marines! Semper Fi, {name}" },
  veterans: { text: "Happy Veterans Day, {name}" },
  thanksgiving: { text: "Happy Thanksgiving, {name}!" },
  day_after_thanksgiving: { text: "Enjoy the long weekend, {name}" },
  christmas_eve: { text: "Merry Christmas Eve, {name}!" },
  christmas: { text: "Merry Christmas, {name}!" },
  nye: { text: "Happy New Year's Eve, {name}!" },
};

/** What the home card shows on a holiday: the greeting (null: the usual one).
 *  `icon` and `image` stay for 0.657 apps and are always null (0.897.1). */
export type HolidayGreeting = { key: string; label: string; text: string | null; icon: string | null; image: string | null };

export function greetingText(g: HolidayGreeting | null, name: string, usual: string): string {
  return g?.text ? g.text.replace("{name}", name) : `${usual}, ${name}`;
}

/** A birthday's greeting (0.916.0): it takes the place of the day's, and a
 *  holiday on the same day follows it without the name ("Happy birthday,
 *  Alex! Merry Christmas!"). */
export function birthdayGreeting(holiday: HolidayGreeting | null): HolidayGreeting {
  const also = holiday?.text?.replace(/,? \{name\}/, "").trim();
  const tail = also ? ` ${/[.!?]$/.test(also) ? also : `${also}.`}` : "";
  return { key: "birthday", label: "Birthday", text: `Happy birthday, {name}!${tail}`, icon: null, image: null };
}

/** Whether YYYY-MM-DD is the birthday's day: same month and day, and a
 *  Feb 29 birthday on Feb 28 in other years. */
export function isBirthdayOn(birthdayISO: string | null, dateISO: string): boolean {
  if (!birthdayISO) return false;
  const md = birthdayISO.slice(5);
  const today = dateISO.slice(5);
  if (md === today) return true;
  const y = Number(dateISO.slice(0, 4));
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  return md === "02-29" && !leap && today === "02-28";
}
