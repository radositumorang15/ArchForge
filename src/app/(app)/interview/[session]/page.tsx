import React from "react";
import { redirect } from "next/navigation";
import { InterviewRoom } from "@/components/interview/InterviewRoom";
import { getSession } from "@/lib/auth";

export default async function InterviewSessionPage({
  params,
}: {
  params: Promise<{ session: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/interview");
  }

  const resolvedParams = await params;

  return (
    <InterviewRoom
      user={{
        id: session.userId,
        email: session.email,
        name: session.name,
        role: session.role || "student",
      }}
      initialSessionId={resolvedParams.session}
    />
  );
}
