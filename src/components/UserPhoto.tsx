import Image from "next/image";

// Where AvatarUploader puts a photo, and the only outside address next.config.ts lets
// the image optimizer read.
const UPLOADS = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/`;

// The photo inside a profile circle, resized on the way. An upload may be up to 2 MB,
// and sent as it was, one photo weighed more than the rest of the page put together.
// Those that came with a GitHub or Google account are small, and go out untouched.
export default function UserPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      // The largest circle on the site. The smaller ones share it, so that a photo is
      // downloaded once however many times a page shows it.
      width={64}
      height={64}
      unoptimized={!src.startsWith(UPLOADS)}
      className="h-full w-full object-cover"
    />
  );
}
