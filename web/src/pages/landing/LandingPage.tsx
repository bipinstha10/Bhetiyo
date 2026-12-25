import { useRef } from "react";
import { Link } from "react-router";
import { Layout } from "../../components/Layout.tsx";
import { LOGO_URL } from "../../components/layout.constants.ts";
import { SiteFooter } from "../../components/SiteFooter.tsx";
import { SiteMenu } from "../../components/SiteMenu.tsx";
import { SIGNUP_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { EndBand } from "./EndBand.tsx";
import { PARALLAX } from "./landing.constants.ts";
import * as photos from "./landing.photos.ts";
import { RisingText } from "./RisingText.tsx";
import { useParallax } from "./use-parallax.ts";
import { usePhotoRing } from "./use-photo-ring.ts";

const text = TEXT.landing;
const STEP_PHOTOS = [photos.camera, photos.tables, photos.phone];

function Hero() {
  const ring = useRef<HTMLDivElement>(null);
  const open = usePhotoRing(ring);

  return (
    <section className={open ? "hero hero-open" : "hero"}>
      <div ref={ring} className="ring">
        {photos.RING_PHOTOS.map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>
      <div className="hero-copy">
        <h1>
          <img src={LOGO_URL} alt={TEXT.appName} />
        </h1>
      </div>
    </section>
  );
}

export function LandingPage() {
  const page = useRef<HTMLDivElement>(null);
  useParallax(page);

  return (
    <Layout
      width="full"
      showLogo={false}
      action={<SiteMenu />}
      footer={<SiteFooter />}
    >
      <div ref={page}>
        <Hero />

        <section className="kinds">
          <div className="landing-inner">
            <h2>
              <RisingText text={text.kinds} />
            </h2>
            <Link className="button" to={SIGNUP_ROUTE}>
              {text.start}
            </Link>
            <p>{text.guestNote}</p>
          </div>
        </section>

        <section className="landing-inner landing-steps">
          <h2>
            <RisingText text={text.stepsHeading} />
          </h2>
          <ol className="steps">
            {text.steps.map((step, index) => (
              <li key={step.title}>
                <div className="step-photo">
                  <img
                    src={STEP_PHOTOS[index]}
                    alt=""
                    loading="lazy"
                    data-parallax={PARALLAX.frame}
                  />
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <EndBand />
      </div>
    </Layout>
  );
}
