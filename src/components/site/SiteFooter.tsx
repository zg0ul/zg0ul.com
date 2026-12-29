import { contact } from "@/content/profile";
import { city, cityRooms } from "@/lib/og/meta";
import ZMark from "./ZMark";

export default function SiteFooter({ ar }: { ar: boolean }) {
  return (
    <footer className="border-line border-t">
      <div className="wrap text-dim flex min-h-22 flex-wrap items-center justify-between gap-4 py-6 text-[15px]">
        <span className="inline-flex items-center gap-3">
          <ZMark className="text-neon h-5 w-6" />© {new Date().getFullYear()}{" "}
          {ar ? "محمد الزغول" : "Mohammad Zgoul"}
        </span>
        <span className="flex flex-wrap gap-1">
          <a className="nl" href={ar ? "/ar/links" : "/links"}>
            {ar ? "روابطي" : "Links"}
          </a>
          <a className="nl" href={contact.github}>
            GitHub
          </a>
          <a className="nl" href={contact.linkedin}>
            LinkedIn
          </a>
          <a className="nl" href={`mailto:${contact.email}`}>
            {ar ? "البريد" : "Email"}
          </a>
          {!cityRooms && (
            <a className="nl" href={city} hrefLang="en">
              {ar
                ? "تجربة تفاعلية (بالإنجليزية)"
                : "Interactive experiment"}
            </a>
          )}
        </span>
      </div>
    </footer>
  );
}
