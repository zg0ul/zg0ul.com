import { Link2 } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaDiscord,
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaMedium,
  FaPinterestP,
  FaProductHunt,
  FaRedditAlien,
  FaSnapchat,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaTwitch,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

const icons: Record<string, IconType> = {
  "discord.com": FaDiscord,
  "discord.gg": FaDiscord,
  "facebook.com": FaFacebookF,
  "github.com": FaGithub,
  "instagram.com": FaInstagram,
  "linkedin.com": FaLinkedinIn,
  "medium.com": FaMedium,
  "pinterest.com": FaPinterestP,
  "producthunt.com": FaProductHunt,
  "reddit.com": FaRedditAlien,
  "snapchat.com": FaSnapchat,
  "t.me": FaTelegram,
  "threads.com": FaThreads,
  "threads.net": FaThreads,
  "tiktok.com": FaTiktok,
  "twitch.tv": FaTwitch,
  "wa.me": FaWhatsapp,
  "x.com": FaXTwitter,
  "youtube.com": FaYoutube,
};

/** The logo of the site an address belongs to, or a plain link icon. */
export default function SiteIcon({
  url,
  className,
}: {
  url: string;
  className: string;
}) {
  const host = URL.canParse(url) ? new URL(url).hostname : "";
  const Icon = icons[host.replace(/^(?:www|m)\./, "")] ?? Link2;
  return <Icon className={className} aria-hidden="true" />;
}
