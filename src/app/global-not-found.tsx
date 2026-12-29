import RootLayout from "@/components/site/RootLayout";
import MissingPage from "@/components/site/MissingPage";
export const metadata = {
  title: "Page not found",
  metadataBase: new URL("https://zg0ul.com"),
};
export default function GlobalNotFound() {
  return (
    <RootLayout>
      <MissingPage />
    </RootLayout>
  );
}
