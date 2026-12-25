import type { ReactNode } from "react";
import { Layout } from "../components/Layout.tsx";

interface MessagePageProps {
  title: string;
  body: string;
  children?: ReactNode;
}

export function MessagePage({ title, body, children }: MessagePageProps) {
  return (
    <Layout>
      <h1>{title}</h1>
      <p className="lead">{body}</p>
      {children}
    </Layout>
  );
}
