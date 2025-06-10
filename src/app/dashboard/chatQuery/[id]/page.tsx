import ChatWrapper from "@/components/dashboard/support/ChatWrapper";


export default function Page({ params }: { params: { id: string } }) {
  return <ChatWrapper id={params.id} />;
}
