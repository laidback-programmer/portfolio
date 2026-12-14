export type Project = {
  slug: string;
  title: string;
  category: string;
  description: string;
  // The main image is used for expanded cards, mobile cards, and detail pages.
  image: { src: string; alt: string; width: number; height: number };
  // Use separate portrait artwork for collapsed desktop cards.
  portraitImage?: { src: string; alt: string; width: number; height: number };
  github: string;
  demo?: { href: string; context?: string };
};

export const swinEvdNet = {
  slug: "swin-evdnet",
  portraitImage: {
    src: "/projects/previews/swin-evdnet-portrait.svg",
    alt: "Swin-EVDNet portrait cover placeholder",
    width: 600,
    height: 900,
  },
  title: "Swin-EVDNet",
  category: "AI / Deep Learning",
  description: "Brain tumor segmentation from MRI scans using a 3D Swin Transformer.",
  image: {
    src: "/projects/contractguard/swinevdnet-dark.png",
    alt: "Tether interface with a brain MRI analysis preview",
    width: 1799,
    height: 1115,
  },
  github: "https://github.com/laidback-programmer/brain-tumor-app",
} satisfies Project;

export const contractGuard = {
  slug: "contractguard",
  portraitImage: {
    src: "/projects/previews/contractguard-portrait.svg",
    alt: "ContractGuard portrait cover placeholder",
    width: 600,
    height: 900,
  },
  title: "ContractGuard",
  category: "AI Contract Analyzer",
  description: "AI-powered contract analysis that flags risks and explains complex clauses and leads to the exact sources behind its prediction",
  image: {
    src: "/projects/contractguard/contractguard.png",
    alt: "ContractGuard dashboard with a sidebar and a contract analysis panel",
    width: 1920,
    height: 840,
  },
  github: "https://github.com/laidback-programmer/ContractGuard",
  demo: { href: "https://contract-guard-de6r.vercel.app/" },
} satisfies Project;

export const tarang = {
  slug: "tarang",
  portraitImage: {
    src: "/projects/previews/tarang-portrait.svg",
    alt: "Tarang portrait cover placeholder",
    width: 600,
    height: 900,
  },
  title: "Tarang",
  category: "Mobile / Geospatial",
  description: "A cross-platform coastal safety app for reporting and mapping maritime hazards.",
  image: {
    src: "/projects/tarang.png",
    alt: "Tarang welcome and role selection screens on two phones",
    width: 2561,
    height: 1440,
  },
  github: "https://github.com/laidback-programmer/Tarang",
  demo: {
    href: "https://github.com/laidback-programmer/Tarang/releases/latest",
    context: "Android release",
  },
} satisfies Project;

export const projects: Project[] = [swinEvdNet, contractGuard, tarang];

export function projectHref(slug: string) {
  return `/projects/${slug}`;
}
