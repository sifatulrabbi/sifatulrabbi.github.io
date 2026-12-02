import React from "react";
import { skills } from "@/content/skills";
import { BandHead, type SectionProps } from "../parts";
import { sentenceList } from "../text";

const checklistGroup = "Languages";

const Skills: React.FC<SectionProps> = ({ section }) => (
  <section
    id={section.id}
    className="band"
    data-tab={section.divider}
    aria-labelledby="skills-title"
  >
    <BandHead section={section} titleId="skills-title" />
    <div className="inventory-wrap">
      <article className="sheet form-sheet">
        <header className="form-head">
          <span className="form-title">
            Form 27-B: Equipment issued to subject
          </span>
          <span>Short list</span>
        </header>
        <table className="inv">
          <tbody>
            {Object.entries(skills).map(([group, items]) => (
              <tr key={group}>
                <th scope="row">{group}</th>
                <td>
                  {group === checklistGroup
                    ? items.map((item) => (
                        <span key={item} className="chk on">
                          {item}
                        </span>
                      ))
                    : sentenceList(items)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </div>
  </section>
);

export default Skills;
