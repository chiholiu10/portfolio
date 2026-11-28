import type { HomeSections } from "@/lib/content-model";
import { SectionHeading } from "@/components/molecules/SectionHeading/SectionHeading";
import { ComponentSection } from "@/styles/General.styles";
import {
  IntroBlock,
  IntroGrid,
  IntroBlockCenter,
  IntroSubTitle,
  IntroTitle,
  ValueIcon,
} from "@/components/organisms/Introduction/Introduction.styles";

type IntroductionProps = { data: HomeSections["introduction"] };

export const Introduction = ({ data }: IntroductionProps) => {
  const { section } = data;

  if (!section) {
    return null;
  }

  const { title, subtitle, arrays } = section;

  return (
    <ComponentSection id="introduction">
      <SectionHeading
        id="introduction-section"
        title={title}
        subtitle={subtitle}
        eyebrow={section.eyebrow}
      />
      <IntroGrid>
        {arrays?.map((item, index) => (
          <IntroBlock key={item.title} $index={index}>
            <ValueIcon aria-hidden="true">
              <ValueMark index={index} />
            </ValueIcon>
            <IntroBlockCenter>
              <IntroSubTitle>{item.description}</IntroSubTitle>
              <IntroTitle>{item.title}</IntroTitle>
            </IntroBlockCenter>
          </IntroBlock>
        ))}
      </IntroGrid>
    </ComponentSection>
  );
};

const ValueMark = ({ index }: { index: number }) => {
  const common = {
    className: "ui-svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (index === 0) {
    return (
      <svg {...common}>
        <path className="ui-path" d="M12 3v18M7.5 7.5 12 3l4.5 4.5" />
        <path className="ui-path" d="M5 15.5A8.5 8.5 0 0 0 19 15.5" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg {...common}>
        <circle className="ui-circle" cx="12" cy="12" r="8" />
        <circle className="ui-circle" cx="12" cy="12" r="3" />
        <path className="ui-path" d="m15 9 5-5M16.5 4H20v3.5" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...common}>
        <circle className="ui-circle" cx="8" cy="9" r="3" />
        <circle className="ui-circle" cx="17" cy="8" r="2.5" />
        <path
          className="ui-path"
          d="M3 20c.5-4 2.3-6 5-6s4.5 2 5 6M14 14c3.8 0 5.8 2 6.2 5"
        />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path className="ui-path" d="M4 19V9M10 19V5M16 19v-7M3 19h18" />
      <path className="ui-path" d="m4 7 5-3 6 5 5-5" />
    </svg>
  );
};
