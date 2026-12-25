import { useEffect, useState } from "react";
import { QR_CODE_PIXELS } from "./events.constants.ts";

export function useQrCode(url: string) {
  const [image, setImage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setImage(null);
    setFailed(false);

    // Loaded only when needed, so guests never download it.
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

  return { image, failed };
}
