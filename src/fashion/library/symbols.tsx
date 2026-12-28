import {
  Backpack,
  Scissors,
  GlassWater,
  Shirt,
  Sun,
  Watch,
  Sparkles,
  Droplets,
  Wind,
  SoapDispenserDroplet,
  Glasses,
  Wallet,
  Diamond,
  Footprints,
} from "lucide-react";
export function CombIcon({ k }: { k: string }) {
  const Icon =
    (
      {
        bags: Backpack,
        hairstyles: Scissors,
        beard: Scissors,
        skincare: Droplets,
        haircare: SoapDispenserDroplet,
        fragrance: Wind,
        hygiene: Sparkles,
        sunglasses: Glasses,
        wallets: Wallet,
        jewellery: Diamond,
        socks: Footprints,
        caps: Sun,
        ties: Shirt,
        belts: Watch,
      } as Record<string, typeof GlassWater>
    )[k] || Sparkles;
  const art: Record<string, React.ReactNode> = {
    ties: (
      <path
        d="M82 15h36l-10 22H92ZM92 38l-12 68 20 21 20-21-12-68ZM89 59l21-10M86 80l28-14M82 104l35-17"
        fill="#657a8a"
        stroke="#d5bea2"
        strokeWidth="3"
      />
    ),
    caps: (
      <path
        d="M41 82Q43 27 102 27T165 82Q77 80 41 82L18 102Q63 112 130 82M78 81Q78 29 105 27M115 80Q120 27 101 27M96 24h12"
        fill="#818e71"
        strokeWidth="2"
      />
    ),
    belts: (
      <g>
        <ellipse cx="104" cy="68" rx="72" ry="31" fill="#9e6945" />
        <ellipse cx="104" cy="59" rx="69" ry="22" fill="#eae2d1" />
        <path d="M31 65v28Q98 126 177 91V63Q111 100 31 65" fill="#976343" />
        <rect
          x="58"
          y="75"
          width="49"
          height="38"
          rx="5"
          stroke="#d9bb81"
          strokeWidth="6"
        />
        <path d="M60 91h28" stroke="#dec38e" strokeWidth="4" />
      </g>
    ),
    socks: (
      <path
        d="M70 19h39v65q0 12-14 15L49 120q-30-4-12-24L70 79ZM70 32h39M80 19v13M90 19v13M100 19v13M108 74q-25-1-18 27M44 92l16 23"
        fill="#778ba0"
        strokeWidth="2"
        transform="translate(24 0)"
      />
    ),
    beard: (
      <path
        d="M52 33Q66 84 85 63Q100 54 115 63Q137 83 148 33L141 89Q100 143 59 89ZM79 81Q100 67 121 81Q100 111 79 81"
        fill="#635044"
        fillRule="evenodd"
      />
    ),
    fragrance: (
      <g fill="#c5a168">
        <rect x="66" y="45" width="68" height="74" rx="10" />
        <path d="M90 45V29h20v16M81 29V15h38v14Z" fill="#434739" />
        <path d="M75 70h50v26H75Z" fill="#f6eed8" />
      </g>
    ),
  };
  return (
    art[k] || (
      <Icon
        x={53}
        y={23}
        width={94}
        height={94}
        strokeWidth={1.1}
        color="#475336"
        fill="#dbd6bd"
      />
    )
  );
}
