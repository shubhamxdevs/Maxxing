import { useId } from "react";
import { CombIcon } from "./symbols";
import type { Topic } from "./topics";

function Dial({ k }: { k: string }) {
  const square = ["smartwatch", "digital"].includes(k),
    metal = ["chronograph", "dive", "skeleton"].includes(k);
  const dark = ["field", "pilot", "dive", "sports", "smartwatch"].includes(k);
  const ink = dark ? "#fbf2d9" : "#363f37";
  return (
    <g>
      <path
        d="M79 5h42l6 36v60l-6 34H79l-6-34V41Z"
        fill={
          metal
            ? "#abb0ab"
            : k === "field"
              ? "#738162"
              : square || k === "sports"
                ? "#424949"
                : "#905f42"
        }
      />
      {metal ? (
        Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={"M77 " + i * 10 + "h46"} stroke="#6e7977" />
        ))
      ) : (
        <path d="M84 9v121M116 9v121" stroke="#eee0c6" strokeDasharray="2 3" />
      )}
      <rect
        x={square ? 135 : 141}
        y="63"
        width="9"
        height="14"
        rx="2"
        fill="#94958d"
      />
      {k === "chronograph" && (
        <path d="M135 40l9-6 4 7-9 6M135 99l9 6 4-7-9-6" fill="#777f7c" />
      )}
      <rect
        x={square ? 62 : 56}
        y="26"
        width={square ? 76 : 88}
        height="88"
        rx={square ? 16 : 44}
        fill="#c4c6bd"
      />
      <rect
        x={square ? 67 : 61}
        y="31"
        width={square ? 66 : 78}
        height="78"
        rx={square ? 12 : 39}
        fill={dark ? "#263c3d" : square ? "#c1cfbf" : "#fff8e7"}
      />
      {square ? (
        <g fill={ink} stroke="none" fontFamily="monospace" textAnchor="middle">
          <text x="100" y="76" fontSize="19" fontWeight="bold">
            10:08
          </text>
          {k === "digital" ? (
            <text x="100" y="54" fontSize="9">
              MON 24
            </text>
          ) : (
            <g fill="none" strokeWidth="4" strokeLinecap="round">
              <path d="M86 52q14-24 28 0" stroke="#e5b465" />
              <path d="M90 56q10-17 20 0" stroke="#93c899" />
            </g>
          )}
          <path d="M84 90h32" stroke={ink} strokeWidth="2" />
        </g>
      ) : (
        <g stroke={ink}>
          {k === "dive" && <circle cx="100" cy="70" r="29" fill="none" />}
          {Array.from({ length: k === "dive" ? 60 : 12 }, (_, i) => (
            <path
              key={i}
              d={k === "dive" && i % 5 ? "M100 33v2" : "M100 33v6"}
              strokeWidth={i % 3 ? 1 : 2.5}
              transform={"rotate(" + i * (k === "dive" ? 6 : 30) + " 100 70)"}
            />
          ))}
          {["field", "pilot"].includes(k) &&
            [12, 3, 6, 9].map((v, i) => (
              <text
                key={i}
                x={[100, 125, 100, 75][i]}
                y={[50, 74, 99, 74][i]}
                fill={ink}
                fontSize="12"
                stroke="none"
                textAnchor="middle"
              >
                {v}
              </text>
            ))}
          {["chronograph", "skeleton"].includes(k) &&
            [
              [83, 72],
              [115, 72],
              [100, 87],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={k === "skeleton" ? 12 : 9}
                  fill={k === "skeleton" ? "#b0925e" : "#cdd4ce"}
                />
                <circle cx={x} cy={y} r="6" fill="none" strokeDasharray="1 2" />
                <path d={"M" + x + " " + y + "v-5"} />
              </g>
            ))}
          <path d="M83 58l17 12 22-17" strokeWidth="3" fill="none" />
          <path d="M96 61l14 32" stroke="#bf6b3b" />
          <circle cx="100" cy="70" r="3" fill="#c2965b" />
        </g>
      )}
    </g>
  );
}

function Shirt({ k, pattern }: { k: string; pattern: string }) {
  const tee = ["t-shirt", "henley", "oversized"].includes(k),
    short = tee || ["casual", "polo", "cuban-collar", "linen"].includes(k),
    wide = k === "oversized";
  const palette: Record<string, string> = {
    "t-shirt": "#fffdf4",
    denim: "#728da0",
    oxford: "#bbcfdc",
    polo: "#71866d",
    henley: "#b2b69b",
    "cuban-collar": "#c99067",
    "mandarin-collar": "#d2c5ae",
    linen: "#faf1d8",
    oversized: "#697a85",
    casual: "#c9b17e",
    flannel: "url(#" + pattern + ")",
  };
  return (
    <g>
      <defs>
        <pattern
          id={pattern}
          patternUnits="userSpaceOnUse"
          width="18"
          height="18"
        >
          <rect width="18" height="18" stroke="none" fill="#9e6257" />
          <path
            d="M5 0v18M0 5h18"
            stroke="#483e38"
            opacity=".6"
            strokeWidth="6"
          />
          <path d="M13 0v18M0 13h18" stroke="#dec6a9" strokeWidth="1" />
        </pattern>
      </defs>
      <g
        transform={wide ? "translate(-26 0) scale(1.26 1)" : "translate(0 0)"}
        fill={palette[k] || "#fffdf6"}
      >
        <path
          d={
            short
              ? "M84 15L56 26 33 65 57 77 64 60 63 126Q100 130 137 126L136 60 143 77 167 65 144 26 116 15Z"
              : "M84 15L56 26 39 115 56 118 66 63 64 120Q100 138 136 120L134 63 144 118 161 115 144 26 116 15Z"
          }
        />
        <path
          d="M56 26Q66 34 65 61M144 26Q134 34 135 61"
          fill="none"
          opacity=".65"
        />
        {!short && (
          <path d="M39 108l19 3M161 108l-19 3M40 115v6l15 2 1-6M160 115v6l-15 2-1-6" />
        )}
        {tee ? (
          <>
            <path d="M84 15Q100 45 116 15Q100 22 84 15Z" fill="#eee6d5" />
            <path d="M80 17Q100 52 120 17" fill="none" />
          </>
        ) : k === "mandarin-collar" ? (
          <path d="M83 15v-6q17 4 34 0v7l-17 10Z" />
        ) : k === "cuban-collar" ? (
          <path d="M86 12l-13 14 8 1-4 6 23 19 23-19-4-6 8-1-13-14-14 33Z" />
        ) : (
          <>
            <path d="M84 12h32l-16 17Z" fill="#ded6c4" />
            <path d="M84 12l-9 9 8 19 17-11 17 11 8-19-9-9-16 17Z" />
            {k === "oxford" &&
              [84, 116].map((x) => (
                <circle key={x} cx={x} cy="35" r="1.7" fill="#fff" />
              ))}
          </>
        )}
        {(!tee || k === "henley") && (
          <g>
            <path
              d={
                k === "polo" || k === "henley"
                  ? "M96 30v31h8V30"
                  : k === "cuban-collar"
                    ? "M100 52v75"
                    : "M100 29v98"
              }
            />
            {(k === "polo" || k === "henley"
              ? [36, 45, 54]
              : [37, 53, 69, 85, 101, 117]
            )
              .filter((y) => k !== "cuban-collar" || y > 45)
              .map((y) => (
                <circle key={y} cx="100" cy={y} r="1.55" fill="#fcfaf0" />
              ))}
          </g>
        )}
        {["denim", "casual", "oxford", "flannel"].includes(k) &&
          (k === "denim" || k === "flannel" ? [72, 110] : [110]).map((x) => (
            <path
              key={x}
              d={"M" + x + " 49h17v17l-8 4-9-4ZM" + x + " 50l9 6 8-6"}
            />
          ))}
        <path
          d="M68 118Q100 124 132 118"
          fill="none"
          opacity=".55"
          strokeDasharray="2 2"
        />
      </g>
    </g>
  );
}
function Pants({ k }: { k: string }) {
  const wide = ["wide-leg", "parachute", "shorts", "pleated"].includes(k),
    cuff = ["joggers", "parachute"].includes(k),
    short = k === "shorts";
  const w = wide ? 44 : cuff ? 26 : 34,
    y = short ? 80 : 125;
  const color: Record<string, string> = {
    jeans: "#708ba5",
    chinos: "#cdb28a",
    cargo: "#8a906e",
    linen: "#ece2c9",
    corduroy: "#a6774d",
    joggers: "#8b9297",
    pleated: "#b4ae98",
    "wide-leg": "#89989b",
    shorts: "#a5ad89",
  };
  return (
    <g>
      {[1, -1].map((i) => (
        <g
          key={i}
          transform={i === 1 ? undefined : "translate(200 0) scale(-1 1)"}
        >
          <path
            d={"M100 12H66L61 44 " + (96 - w) + " " + y + "H95L100 52"}
            fill={color[k] || "#4b5968"}
          />
          <path
            d="M100 19H66M77 12v10M64 42Q72 35 78 20M96 20v21l4 4"
            fill="none"
            stroke={color[k] ? "#544e42" : "#e7decd"}
          />
          {cuff && (
            <path
              d={"M" + (96 - w) + " 125l4 6h" + (w - 9) + "l4-6Z"}
              fill="#787e76"
            />
          )}
          {k === "cargo" && (
            <path d="M63 51h20v23H63ZM63 52l10 6 10-6" fill="#a5a884" />
          )}
          {k === "track" && (
            <path d="M69 21l-4 102" stroke="#f6edd9" strokeWidth="3" />
          )}
          {k === "pleated" && (
            <path d="M83 19l-5 30 9-30M91 19l-3 25" fill="#827968" />
          )}
          {k === "formal-trousers" && (
            <path d="M81 30l-3 90" stroke="#c6cccd" opacity=".6" />
          )}
          {k === "corduroy" &&
            Array.from({ length: 8 }, (_, n) => (
              <path
                key={n}
                d={"M" + (68 + 3 * n) + " 34l-3 87"}
                strokeWidth="1"
                opacity=".5"
              />
            ))}
          <path
            d={"M" + (97 - w) + " " + (y - 5) + "H94"}
            stroke="#f0e5c8"
            strokeDasharray="2 2"
          />
        </g>
      ))}
      <circle cx="100" cy="15" r="2" fill="#d1b47e" />
      {["track", "joggers", "shorts", "parachute"].includes(k) && (
        <path
          d="M95 16q15 14-7 18M104 16q-10 12 6 21"
          strokeWidth="2"
          fill="none"
          stroke="#ece5d6"
        />
      )}
    </g>
  );
}
function Shoe({ k }: { k: string }) {
  const boot = ["chelsea", "combat", "chukka"].includes(k),
    sport = ["sneakers", "running"].includes(k),
    slip = ["loafers", "boat"].includes(k);
  const shade: Record<string, string> = {
    oxford: "#584b45",
    brogue: "#b17b4c",
    derby: "#855539",
    running: "#98a9b8",
    sneakers: "#f9f6e9",
    boat: "#986544",
    chukka: "#c39d6c",
    combat: "#525456",
    chelsea: "#694d3b",
  };
  if (k === "sandals")
    return (
      <g transform="rotate(-8 100 90)">
        <path fill="#b88154" d="M22 88H178V100H22Z" />
        <path
          fill="#996342"
          d="M36 88Q60 19 87 88H62Q52 61 50 88ZM93 88Q101 38 134 72L145 87H125Q103 40 114 88Z"
        />
      </g>
    );
  return (
    <g transform={boot ? "translate(0 0)" : "translate(0 -12)"}>
      <path
        fill={sport || k === "boat" ? "#fcf7e9" : "#483c34"}
        d="M22 98Q80 108 177 97L176 113H135L131 108Q66 119 24 109Z"
      />
      <path
        fill={shade[k] || "#91644c"}
        d={
          "M22 98Q20 86 40 83L70 78 " +
          (boot
            ? "98 58 103 22 171 27 176 98"
            : slip
              ? "105 59 Q133 73 168 61 L177 98"
              : sport
                ? "103 43 Q145 72 166 49 L177 98"
                : "102 53 Q135 71 168 57 L177 98") +
          "Q98 106 22 98Z"
        }
      />
      {k === "chelsea" ? (
        <path d="M119 25L153 27 148 76Q128 84 122 66Z" fill="#413a38" />
      ) : k === "monk-strap" ? (
        <>
          <path d="M78 74l32 16 25-23-32-12Z" fill="#ae7a52" />
          <path
            d="M116 64l14 4-12 13-12-4Z"
            fill="none"
            stroke="#f1d097"
            strokeWidth="3"
          />
        </>
      ) : slip ? (
        <>
          <path
            d="M33 85Q69 92 98 71L122 74"
            fill="none"
            stroke="#e9c49e"
            strokeDasharray="3 2"
          />
          {k === "loafers" ? (
            <path d="M82 71l20 15 10-10-17-13ZM91 71l8 6" fill="#754527" />
          ) : (
            <path
              d="M104 63q8-21 9-2t16-5M127 75l39-7"
              fill="none"
              stroke="#eee4cc"
              strokeWidth="2"
            />
          )}
        </>
      ) : (
        <>
          {["derby", "combat", "chukka"].includes(k) && (
            <path
              d={"M76 76l28 15 34-24-33-" + (boot ? 28 : 13) + "Z"}
              fill={shade[k]}
            />
          )}
          {k === "oxford" && (
            <path
              d="M68 79Q112 76 119 101M53 82l10 18"
              fill="none"
              stroke="#e3cdb7"
            />
          )}
          {k === "brogue" && (
            <path
              d="M33 91l30-4 8 10 28-9 14 11M88 82l35 2 13-13"
              fill="none"
              strokeDasharray="1 5"
              strokeWidth="2.6"
            />
          )}
          {Array.from(
            { length: k === "combat" ? 8 : k === "chukka" ? 3 : 5 },
            (_, i) => (
              <path
                key={i}
                d={
                  "M" + (78 + Math.min(5, i) * 5) + " " + (74 - i * 6) + "l16 6"
                }
                stroke={sport ? "#676d6a" : "#eedbbc"}
                strokeWidth="2"
              />
            ),
          )}
          {sport && (
            <path
              d={
                k === "running"
                  ? "M54 91l38 1 39-18-22 22 58-24"
                  : "M123 61l-12 22 28 16M146 54l14 42"
              }
              fill="none"
              strokeWidth="4"
              stroke="#667e73"
            />
          )}
        </>
      )}
      {k === "combat" && (
        <path d="M24 111h152" strokeWidth="6" strokeDasharray="6 5" />
      )}
    </g>
  );
}

export function Illustration({ t }: { t: Topic }) {
  const id = useId();
  return (
    <svg
      className="lineArt"
      aria-hidden="true"
      viewBox="0 0 200 140"
      fill="none"
      stroke="#44473e"
      strokeWidth="1.45"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {t.family === "watches" ? (
        <Dial k={t.key} />
      ) : t.family === "shirts" ? (
        <Shirt k={t.key} pattern={id} />
      ) : t.family === "pants" ? (
        <Pants k={t.key} />
      ) : t.family === "shoes" ? (
        <Shoe k={t.key} />
      ) : (
        <CombIcon k={t.key} />
      )}
    </svg>
  );
}
