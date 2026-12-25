import { Layout } from "../components/Layout.tsx";

interface MessagePageProps {
  title: string;
  body: string;
}

export function MessagePage({ title, body }: MessagePageProps) {
  return (
    <Layout>
      <h1>{title}</h1>
      <p className="lead">{body}</p>
    </Layout>
  );
}
