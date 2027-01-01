import Image from "next/image";
export default function BrandLogo() {
  return (
    <span className="brand-lockup">
      <Image
        className="brand-wordmark"
        src="/bun2too/logoHighRes.png"
        alt="Bun2Too"
        width={158}
        height={46}
        loading="eager"
      />
    </span>
  );
}
