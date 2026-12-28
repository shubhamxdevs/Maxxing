import { ArrowUpRight } from "lucide-react";
import { photo } from "../model";
import { families, topics } from "./topics";
export function CategoryGrid({ compact = false }: { compact?: boolean }) {
  return (
    <div className={"families" + (compact ? " compact" : "")}>
      {families.map((f) => (
        <a key={f.key} href={"#categories/" + f.key}>
          <div className="cover">
            <img
              src={photo(
                f.key === "styles" ? "look-indo-western" : "family-" + f.key,
              )}
              alt={f.alt}
              loading={compact ? "lazy" : "eager"}
            />
          </div>
          <div className="familyText">
            <span>{f.name}</span>
            <small>
              {topics.filter((t) => t.family === f.key).length} topics
            </small>
            <ArrowUpRight />
          </div>
        </a>
      ))}
    </div>
  );
}
