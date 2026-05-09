export default function Logo({ variant = "horizontal", height = 40, title = "İSTE Akıllı Dijital Kütüphane" }) {
  const src = variant === "mark" ? "/logo-mark.svg" : "/logo-horizontal.svg";
  return <img src={src} alt={title} height={height} style={{ display: "block" }} />;
}
