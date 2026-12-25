import { Fragment, useRef } from "react";
import { Link } from "react-router";
import { Layout } from "../../components/Layout.tsx";
import { SiteFooter } from "../../components/SiteFooter.tsx";
import { SiteMenu } from "../../components/SiteMenu.tsx";
import { SIGNUP_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { EndBand } from "../landing/EndBand.tsx";
import { RisingText } from "../landing/RisingText.tsx";
import { useParallax } from "../landing/use-parallax.ts";
import { GalleryPreview, PREVIEWS, ResultsPreview } from "./previews.tsx";
import { useStory } from "./use-story.ts";

const text = TEXT.howItWorks;

function Story() {
  const story = useRef<HTMLDivElement>(null);
  useStory(story);

  return (
    <div ref={story} className="story">
      {text.chapters.map((chapter, chapterIndex) => (
        <Fragment key={chapter.id}>
          {/* Links land here, because the section itself moves while pinned. */}
          <div id={chapter.id} data-chapter-start />
          <section data-chapter>
            <p className="chapter-when">{chapter.when}</p>
            <h2>
              <RisingText text={chapter.title} />
            </h2>
            <ol className="chapter-steps">
              {chapter.steps.map((step, stepIndex) => {
                const Preview = PREVIEWS[chapterIndex]?.[stepIndex];

                return (
                  <li key={step.title} data-step>
                    <div className="step-copy">
                      <p className="step-who">{step.who}</p>
                      <h3>{step.title}</h3>
                      <p>{step.body}</p>
                    </div>
                    {/* Only pictures of the app, so nothing in them works. */}
                    <div className="preview" aria-hidden="true" inert>
                      {Preview && <Preview />}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </Fragment>
      ))}
    </div>
  );
}

export function HowItWorksPage() {
  const page = useRef<HTMLDivElement>(null);
  useParallax(page);

  return (
    <Layout width="full" action={<SiteMenu />} footer={<SiteFooter />}>
      <div ref={page}>
        <section className="how-hero">
          <div className="how-hero-copy">
            <h1>
              <RisingText text={text.heading} />
            </h1>
            <p className="lead">{text.intro}</p>
            <Link className="button" to={SIGNUP_ROUTE}>
              {TEXT.landing.start}
            </Link>
            <a className="button-quiet" href={`#${text.chapters[0].id}`}>
              {text.seeSteps}
            </a>
          </div>
          <div className="how-hero-preview" aria-hidden="true" inert>
            <GalleryPreview />
            <ResultsPreview />
          </div>
        </section>
        <Story />
        <EndBand />
      </div>
    </Layout>
  );
}
