import { TEXT } from "../../text.ts";
import { useQrCode } from "./use-qr-code.ts";

interface QrCodeProps {
  url: string;
  eventName: string;
}

export function QrCode({ url, eventName }: QrCodeProps) {
  const { image, failed } = useQrCode(url);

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
