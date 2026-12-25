import { Link } from "react-router";
import { SIGNUP_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { Backdrop } from "./Backdrop.tsx";
import { toast } from "./landing.photos.ts";
import { RisingText } from "./RisingText.tsx";

export function EndBand() {
  return (
    <section className="photo-band">
      <Backdrop src={toast} />
      <div className="landing-inner">
        <h2>
          <RisingText text={TEXT.landing.endHeading} />
        </h2>
        <Link className="button" to={SIGNUP_ROUTE}>
          {TEXT.landing.start}
        </Link>
      </div>
    </section>
  );
}
