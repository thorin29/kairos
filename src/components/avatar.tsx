import {
  avatarUrl,
  companionAvatarImage,
  companionAvatarOf,
  iconGlyph,
  initialOf,
  isUploaded,
  parseAvatarTransform,
  avatarTransformCss,
} from "@/lib/avatars";

const sizes = {
  xs: "h-6 w-6 text-[0.6rem]",
  sm: "h-9 w-9 text-base",
  md: "h-12 w-12 text-xl",
  lg: "h-16 w-16 text-3xl",
} as const;

/**
 * Falls back through uploaded photo, chosen icon, then the first letter of the
 * name — so there is never an empty hole in a layout.
 *
 * The outer circle is ALWAYS the same element and size; only its contents
 * change. That way adding or removing a photo never shifts the box or anything
 * positioned against it (e.g. the calendar name tags). The person's color is
 * the ring, so a photo stays legible while still being identifiable.
 */
export function Avatar({
  name,
  color,
  avatarPath,
  avatarPosition,
  size = "md",
}: {
  name: string;
  color: string;
  avatarPath?: string | null;
  avatarPosition?: string | null;
  size?: keyof typeof sizes;
}) {
  const isPhoto = isUploaded(avatarPath);
  const companion = companionAvatarOf(avatarPath);
  const glyph = iconGlyph(avatarPath);

  return (
    <span
      aria-hidden
      className={`${sizes[size]} block shrink-0 overflow-hidden rounded-full align-middle select-none`}
      style={{
        boxShadow: `0 0 0 2.5px ${color}`,
        backgroundColor: `${color}1a`,
        color,
      }}
    >
      {companion ? (
        // A companion sprite is transparent art, not a photo: fit it whole with
        // a little air rather than cropping it to the circle.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={companionAvatarImage(companion)}
          alt=""
          className="h-full w-full object-contain p-[12%]"
        />
      ) : isPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl(avatarPath, size === "xs" || size === "sm" ? 128 : 256)}
          alt=""
          className="h-full w-full object-cover"
          style={{ transform: avatarTransformCss(parseAvatarTransform(avatarPosition)) }}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center">
          {glyph ?? (
            <span className="font-display font-semibold">{initialOf(name)}</span>
          )}
        </span>
      )}
    </span>
  );
}
