import React from "react";
import { redirect } from "next/navigation";
import { ScheduleView } from "@/components/schedule/ScheduleView";
import { getSession } from "@/lib/auth";

export default async function SchedulePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/schedule");
  }

  return <ScheduleView />;
}
