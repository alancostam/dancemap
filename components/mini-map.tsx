"use client";

import dynamic from "next/dynamic";

const MiniMapCanvas = dynamic(() => import("./mini-map-canvas"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-surface" />,
});

export function MiniMap(props: { lat: number; lng: number; approximate: boolean }) {
  return <MiniMapCanvas {...props} />;
}
