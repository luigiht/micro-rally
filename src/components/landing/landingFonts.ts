import { Fugaz_One } from 'next/font/google';
import localFont from 'next/font/local';

/**
 * The design's display face, self-hosted by next/font at build time (Figma's
 * font server is not used). DM Sans, its body face, comes from the root
 * layout, which the whole game shares.
 */
const display = Fugaz_One({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--landing-display',
});

/**
 * The headings' pixel face: CS Matbold Pixel (demo), © Craft Supply Co. Its
 * demo covers only A–Z, a–z and space; the rest falls back to Fugaz One.
 */
const pixel = localFont({
  src: './fonts/cs-matbold-pixel-demo.otf',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--landing-pixel',
  // No generated Arial stand-in: missing glyphs should fall through to Fugaz One.
  adjustFontFallback: false,
});

/** The class that defines the landing faces' CSS variables; wrap every page in the landing's style with it. */
export const landingFontClass = `${display.variable} ${pixel.variable}`;
