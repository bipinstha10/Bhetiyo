import { Layout } from "../components/Layout.tsx";

export function MessagePage({ title, body }: { title: string; body: string }) {
  return (
    <Layout>
      <h1>{title}</h1>
      <p className="lead">{body}</p>
    </Layout>
  );
}
