import type { ReactNode } from "react";
import { TEXT } from "../../text.ts";
import { RING_PHOTOS } from "../landing/landing.photos.ts";
import { SAMPLE, VIDEO } from "./how-it-works.constants.ts";
import { PreviewVideo } from "./PreviewVideo.tsx";
import control from "./videos/control.mp4";
import controlPoster from "./videos/control.webp";
import create from "./videos/create.mp4";
import createPoster from "./videos/create.webp";
import deletion from "./videos/deletion.mp4";
import deletionPoster from "./videos/deletion.webp";
import faces from "./videos/faces.mp4";
import facesPoster from "./videos/faces.webp";
import qr from "./videos/qr.mp4";
import qrPoster from "./videos/qr.webp";
import save from "./videos/save.mp4";
import savePoster from "./videos/save.webp";
import selfie from "./videos/selfie.mp4";
import selfiePoster from "./videos/selfie.webp";
import upload from "./videos/upload.mp4";
import uploadPoster from "./videos/upload.webp";

const text = TEXT.howItWorks.preview;

function PhotoGrid({ count, waiting = 0 }: { count: number; waiting?: number }) {
  return (
    <div className="preview-grid">
      {RING_PHOTOS.slice(0, count).map((src) => (
        <img key={src} src={src} alt="" loading="lazy" />
      ))}
      {Array.from({ length: waiting }, (_, index) => (
        <span key={index} className="preview-waiting">
          {TEXT.event.processing}
        </span>
      ))}
    </div>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="phone">
      <p className="phone-event">{text.eventName}</p>
      {children}
    </div>
  );
}

function CreatePreview() {
  return <PreviewVideo src={create} poster={createPoster} {...VIDEO.create} />;
}

function QrPreview() {
  return (
    <PreviewVideo
      frame="preview-venue"
      src={qr}
      poster={qrPoster}
      {...VIDEO.venue}
    />
  );
}

function UploadPreview() {
  return <PreviewVideo src={upload} poster={uploadPoster} {...VIDEO.upload} />;
}

function FacesPreview() {
  return <PreviewVideo src={faces} poster={facesPoster} {...VIDEO.faces} />;
}

export function GalleryPreview() {
  return (
    <div className="preview-card">
      <p className="preview-title">{text.eventName}</p>
      <p className="preview-label">{TEXT.event.countMany(SAMPLE.photos)}</p>
      <PhotoGrid count={7} waiting={2} />
    </div>
  );
}

function SelfiePreview() {
  return (
    <PreviewVideo frame="phone" src={selfie} poster={selfiePoster} {...VIDEO.phone} />
  );
}

function SavePreview() {
  return (
    <PreviewVideo frame="phone" src={save} poster={savePoster} {...VIDEO.phone} />
  );
}

export function ResultsPreview() {
  return (
    <Phone>
      <p className="preview-title">{TEXT.guest.foundMany(SAMPLE.found)}</p>
      <PhotoGrid count={SAMPLE.found} />
    </Phone>
  );
}

function ControlPreview() {
  return (
    <PreviewVideo src={control} poster={controlPoster} {...VIDEO.control} />
  );
}

function DeletionPreview() {
  return (
    <PreviewVideo src={deletion} poster={deletionPoster} {...VIDEO.deletion} />
  );
}

// One for each step of TEXT.howItWorks, chapter by chapter.
export const PREVIEWS = [
  [CreatePreview, QrPreview],
  [UploadPreview, FacesPreview],
  [SelfiePreview, SavePreview],
  [ControlPreview, DeletionPreview],
];
