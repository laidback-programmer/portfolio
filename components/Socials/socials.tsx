import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import { FiFileText } from "react-icons/fi";
import {
  SiGithub,
  SiHackerrank,
  SiInstagram,
  SiLeetcode,
} from "react-icons/si";

const LINKS: {
  label: string;
  icon: IconType;
  href: string;
}[] = [
  {
    label: "LinkedIn",
    icon: FaLinkedin,
    href: "https://www.linkedin.com/in/arya-kant-rajvanshi-141bbb28a",
  },
  {
    label: "GitHub",
    icon: SiGithub,
    href: "https://github.com/laidback-programmer",
  },
  {
    label: "Instagram",
    icon: SiInstagram,
    href: "https://instagram.com/YOUR_USERNAME",
  },
  {
    label: "LeetCode",
    icon: SiLeetcode,
    href: "https://leetcode.com/u/YOUR_USERNAME",
  },
  {
    label: "HackerRank",
    icon: SiHackerrank,
    href: "https://www.hackerrank.com/profile/YOUR_USERNAME",
  },
  { label: "Resume", icon: FiFileText, href: "/My_CV.pdf" },
];

export function FloatingSocials({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Social links" className={`w-full max-w-xl ${className}`}>
      <ul
        className="
          grid w-full grid-cols-6 items-center gap-x-0 min-[375px]:gap-x-2 sm:gap-x-6.5 md:gap-x-0 lg:gap-x-2.5
        "
      >
        {LINKS.map(({ label, icon: Icon, href }) => (
          <li key={label} className="min-w-0">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="
                group relative mx-auto grid aspect-square min-h-11 min-w-11 w-full max-w-16 place-items-center rounded-full text-foreground
                md:max-w-20
                focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground
              "
            >
              {/* Hover / focus ring */}
              <span
                aria-hidden="true"
                className="
                  pointer-events-none absolute -inset-0.5 rounded-full
                  border-2 border-current opacity-0
                  group-hover:opacity-100 group-focus-visible:opacity-100
                  motion-safe:scale-75 motion-safe:transition-[opacity,transform] motion-safe:duration-300
                  motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105
                "
              />
              <Icon aria-hidden className="h-auto w-[72%] max-w-14" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
