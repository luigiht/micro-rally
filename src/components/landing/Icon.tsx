import Image from 'next/image';
import { landingAsset } from './landingContent';

/** An inline SVG icon from `public/landing`, decorative. */
export function Icon({ name, w, h }: { name: string; w: number; h: number }) {
  return <Image src={landingAsset(name)} alt="" width={w} height={h} unoptimized />;
}
