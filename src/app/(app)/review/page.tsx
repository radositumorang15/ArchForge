import React from "react";
import { redirect } from "next/navigation";
import { SRSReviewView } from "@/components/srs/SRSReviewView";
import { getSession } from "@/lib/auth";
import { getDefaultSrsCards } from "@/lib/content-store";

export default async function ReviewPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/review");
  }
  const fallbackCards = getDefaultSrsCards();

  return <SRSReviewView fallbackCards={fallbackCards} />;
}
