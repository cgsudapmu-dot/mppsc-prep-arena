import Image from 'next/image';

export function BrandLogo({ size = 28 }: { size?: number }) {
  return (
    <Image
      src="/images/logo.svg"
      alt="MPPSC Prep Arena"
      width={size}
      height={size}
      className="shrink-0"
      priority
    />
  );
}
