import { useEffect, useState } from "react";
import { TEXT } from "../../text.ts";
import { QR_CODE_PIXELS } from "./events.constants.ts";

interface QrCodeProps {
  url: string;
  eventName: string;
}

export function QrCode({ url, eventName }: QrCodeProps) {
  const [image, setImage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setImage(null);
    setFailed(false);

    // Loaded only here, so guests never download it.
    import("qrcode")
      .then(({ default: qrcode }) =>
        qrcode.toDataURL(url, { width: QR_CODE_PIXELS }),
      )
      .then(
        (created) => current && setImage(created),
        () => current && setFailed(true),
      );

    return () => {
      current = false;
    };
  }, [url]);

  if (failed) {
    return <p className="note">{TEXT.guestLink.qrFailed}</p>;
  }

  if (!image) {
    return <div className="qr-code" />;
  }

  return (
    <>
      <img className="qr-code" src={image} alt={TEXT.guestLink.qrAlt} />
      <a
        className="button-quiet"
        href={image}
        download={TEXT.guestLink.qrFileName(eventName)}
      >
        {TEXT.guestLink.saveQr}
      </a>
    </>
  );
}
